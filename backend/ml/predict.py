import os
import sys
import math
import joblib
import pandas as pd
import numpy as np

from . import preprocessing
sys.modules["preprocessing"] = preprocessing
from .preprocessing import CreditPreprocessor

_artifacts_cache = {}

def get_ml_artifacts():
    if "xgb_model" in _artifacts_cache:
        return _artifacts_cache
    
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    artifacts_dir = os.path.join(base_dir, "ml", "artifacts")
    
    _artifacts_cache["preprocessor"] = joblib.load(os.path.join(artifacts_dir, "preprocessor.joblib"))
    _artifacts_cache["xgb_model"] = joblib.load(os.path.join(artifacts_dir, "xgb_model.joblib"))
    _artifacts_cache["rf_model"] = joblib.load(os.path.join(artifacts_dir, "rf_model.joblib"))
    _artifacts_cache["iso_forest"] = joblib.load(os.path.join(artifacts_dir, "iso_forest.joblib"))
    _artifacts_cache["shap_explainer"] = joblib.load(os.path.join(artifacts_dir, "shap_explainer.joblib"))
    
    return _artifacts_cache

def predict_credit_risk(applicant_data: dict) -> dict:
    """
    Computes real credit risk prediction using the trained XGBoost model
    combined with CIBIL Bureau score weighting and live DTI debt-capacity calibration.
    """
    artifacts = get_ml_artifacts()
    preprocessor: CreditPreprocessor = artifacts["preprocessor"]
    xgb_model = artifacts["xgb_model"]
    rf_model = artifacts["rf_model"]

    # Extract CIBIL score (Default 720)
    cibil_score = float(applicant_data.get("cibil_score") or 720.0)
    cibil_score = min(max(cibil_score, 300.0), 900.0)

    # Convert applicant data dict to DataFrame
    data_dict = dict(applicant_data)
    data_dict["cibil_score"] = cibil_score
    df = pd.DataFrame([data_dict])
    X_encoded = preprocessor.transform(df)

    # 1. Base XGBoost probability from feature distributions
    base_xgb_prob = float(xgb_model.predict_proba(X_encoded)[0, 1])
    base_rf_prob = float(rf_model.predict_proba(X_encoded)[0, 1])

    # 2. Extract financial metrics for Debt Service & Leverage Calibration
    req_amount = float(applicant_data.get("requested_amount") or applicant_data.get("credit_amount") or 500000.0)
    duration = max(int(applicant_data.get("loan_duration") or applicant_data.get("duration") or 24), 1)
    monthly_income = float(applicant_data.get("monthly_income") or 50000.0)
    existing_debts = float(applicant_data.get("existing_debts") or 0.0)

    # Calculate projected EMI at standard 10.5% p.a.
    monthly_rate = (10.5 / 100.0) / 12.0
    if monthly_rate > 0 and duration > 0:
        est_emi = (req_amount * monthly_rate) / (1.0 - math.pow(1.0 + monthly_rate, -duration))
    else:
        est_emi = req_amount / duration if duration > 0 else req_amount

    # Projected Debt-To-Income (DTI) ratio
    dti = (existing_debts + est_emi) / monthly_income if monthly_income > 0 else 1.0

    # Progressive Financial Leverage & Debt Capacity Modeling
    if dti <= 0.25:
        dti_impact = dti * 0.20
    elif dti <= 0.45:
        dti_impact = 0.05 + (dti - 0.25) * 0.75
    elif dti <= 0.65:
        dti_impact = 0.20 + (dti - 0.45) * 1.25
    elif dti <= 1.00:
        dti_impact = 0.45 + (dti - 0.65) * 0.85
    else:
        excess_log = min(math.log10(max(dti, 1.0)), 4.0) / 4.0
        dti_impact = 0.7475 + excess_log * 0.20

    # 3. CIBIL Bureau Calibration Adjustment
    if cibil_score >= 780:
        cibil_impact = -0.10 # Excellent tier discount
        cibil_tier = "Prime (780 - 900)"
        cibil_status = "Excellent Credit Record"
    elif cibil_score >= 720:
        cibil_impact = -0.04 # Good tier
        cibil_tier = "Good (720 - 779)"
        cibil_status = "Solid Repayment Record"
    elif cibil_score >= 650:
        cibil_impact = +0.05 # Moderate / Near-Prime tier
        cibil_tier = "Fair / Near-Prime (650 - 719)"
        cibil_status = "Moderate Delinquency Exposure"
    else:
        cibil_impact = +0.22 # Subprime tier
        cibil_tier = "Subprime (< 650)"
        cibil_status = "Elevated Default Risk / Prior Default"

    calibrated_xgb_prob = min(max(base_xgb_prob * 0.50 + dti_impact * 0.35 + (cibil_impact + 0.08) * 0.15, 0.02), 0.985)
    calibrated_rf_prob = min(max(base_rf_prob * 0.50 + dti_impact * 0.35 + (cibil_impact + 0.08) * 0.15, 0.02), 0.985)

    risk_score = int(round(calibrated_xgb_prob * 100))
    rf_risk_score = int(round(calibrated_rf_prob * 100))

    if risk_score <= 35:
        category = "LOW RISK"
        badge_color = "emerald"
    elif risk_score <= 65:
        category = "MODERATE RISK"
        badge_color = "amber"
    else:
        category = "HIGH RISK"
        badge_color = "rose"

    return {
        "risk_probability": round(calibrated_xgb_prob, 4),
        "default_probability": round(calibrated_xgb_prob, 4),
        "risk_score": risk_score,
        "risk_category": category,
        "badge_color": badge_color,
        "rf_risk_score": rf_risk_score,
        "rf_default_probability": round(calibrated_rf_prob, 4),
        "cibil_score": int(cibil_score),
        "cibil_tier": cibil_tier,
        "cibil_status": cibil_status,
        "dti_ratio": round(dti, 3),
        "est_emi": round(est_emi, 2),
        "model_comparison": {
            "xgboost_probability": round(calibrated_xgb_prob, 4),
            "random_forest_probability": round(calibrated_rf_prob, 4),
            "rf_risk_score": rf_risk_score
        },
        "model_name": "XGBoost Customer Credit Classifier v2.0",
        "baseline_model": "Random Forest Ensemble v2.0"
    }
