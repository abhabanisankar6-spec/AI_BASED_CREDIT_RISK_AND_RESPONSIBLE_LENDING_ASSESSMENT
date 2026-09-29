import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Application, FinancialInformation, Applicant, Assessment, Officer
from ..schemas import ScenarioRequest
from ..ml import (
    predict_credit_risk,
    explain_prediction,
    detect_anomalies,
    get_fairness_analysis,
    get_calibration_analysis,
    get_feature_stability_analysis,
    evaluate_scenario,
    calculate_ai_recommended_loan_amount
)
from ..ml.fairness import get_governance_metadata

router = APIRouter(prefix="", tags=["Machine Learning & Responsible AI"])

def extract_applicant_ml_dict(app: Application) -> dict:
    """Extracts combined applicant and financial dictionary formatted for ML inference."""
    applicant = app.applicant
    fin = app.financial_info
    if not applicant or not fin:
        raise HTTPException(status_code=400, detail="Incomplete applicant financial data.")

    return {
        "cibil_score": fin.cibil_score or applicant.cibil_score or 750,
        "loan_duration": fin.loan_duration,
        "duration": fin.loan_duration,
        "requested_amount": fin.requested_amount,
        "credit_amount": fin.requested_amount,
        "installment_commitment": fin.installment_commitment,
        "residence_since": fin.residence_since,
        "age": applicant.age,
        "existing_credits": fin.existing_credits,
        "num_dependents": fin.num_dependents,
        "checking_status": fin.checking_status,
        "credit_history": fin.credit_history,
        "purpose": fin.purpose,
        "savings_status": fin.savings_status,
        "employment_status": applicant.employment_status,
        "years_employed": applicant.years_employed,
        "employment": applicant.years_employed,
        "personal_status": applicant.personal_status,
        "other_parties": fin.other_parties,
        "property_magnitude": fin.property_magnitude,
        "housing": applicant.housing,
        "job": fin.job,
        "own_telephone": fin.own_telephone,
        "foreign_worker": fin.foreign_worker,
        "monthly_income": fin.monthly_income,
        "monthly_expenses": fin.monthly_expenses,
        "existing_debts": fin.existing_debts
    }

@router.post("/applications/{id}/predict")
def predict_application_risk(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    ml_data = extract_applicant_ml_dict(app)
    
    # 1. Real XGBoost Prediction with CIBIL & DTI
    prediction = predict_credit_risk(ml_data)

    # 2. Real SHAP computation
    shap_res = explain_prediction(ml_data)

    # 3. Real Isolation Forest Anomaly Detection
    anomaly_res = detect_anomalies(ml_data)

    # 4. AI Recommended Loan Amount calculation
    ai_recommendation = calculate_ai_recommended_loan_amount(ml_data, prediction)

    # 5. Future Risk Scenario Overview & Comparisons
    scenario_overview = evaluate_scenario(ml_data, {})

    # 6. Save or update Assessment in DB
    existing_assessment = db.query(Assessment).filter(Assessment.application_id == id).first()
    if not existing_assessment:
        assessment = Assessment(
            application_id=app.id,
            officer_id=app.officer_id,
            risk_score=prediction["risk_score"],
            risk_probability=prediction["risk_probability"],
            risk_category=prediction["risk_category"],
            rf_risk_score=prediction["model_comparison"]["rf_risk_score"],
            anomaly_score=anomaly_res["anomaly_index"],
            anomaly_status=anomaly_res["status"],
            shap_summary_json=json.dumps(shap_res),
            fairness_summary_json=json.dumps(get_fairness_analysis(ml_data)),
            calibration_brier_score=prediction["risk_probability"],
            ai_recommended_amount=ai_recommendation["recommended_amount"],
            ai_recommendation_rationale=ai_recommendation["rationale"],
            future_risk_overview_json=json.dumps(scenario_overview)
        )
        db.add(assessment)
    else:
        existing_assessment.risk_score = prediction["risk_score"]
        existing_assessment.risk_probability = prediction["risk_probability"]
        existing_assessment.risk_category = prediction["risk_category"]
        existing_assessment.rf_risk_score = prediction["model_comparison"]["rf_risk_score"]
        existing_assessment.anomaly_score = anomaly_res["anomaly_index"]
        existing_assessment.anomaly_status = anomaly_res["status"]
        existing_assessment.shap_summary_json = json.dumps(shap_res)
        existing_assessment.ai_recommended_amount = ai_recommendation["recommended_amount"]
        existing_assessment.ai_recommendation_rationale = ai_recommendation["rationale"]
        existing_assessment.future_risk_overview_json = json.dumps(scenario_overview)
        assessment = existing_assessment

    app.status = f"Assessed: {prediction['risk_category']}"
    app.updated_at = datetime.utcnow()
    db.commit()

    return {
        "application_id": app.application_id,
        "prediction": prediction,
        "anomaly": anomaly_res,
        "ai_recommendation": ai_recommendation,
        "future_risk_overview": scenario_overview.get("future_risk_overview"),
        "scenario_comparison": scenario_overview.get("scenario_comparison")
    }

@router.get("/applications/{id}/explanation")
def get_application_explanation(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    ml_data = extract_applicant_ml_dict(app)
    shap_res = explain_prediction(ml_data)
    return shap_res

@router.get("/applications/{id}/anomaly")
def get_application_anomaly(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    ml_data = extract_applicant_ml_dict(app)
    anomaly_res = detect_anomalies(ml_data)
    return anomaly_res

@router.get("/applications/{id}/fairness")
def get_application_fairness(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    ml_data = extract_applicant_ml_dict(app)
    return get_fairness_analysis(ml_data)

@router.get("/applications/{id}/calibration")
def get_application_calibration(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    assessment = db.query(Assessment).filter(Assessment.application_id == id).first()
    prob = assessment.risk_probability if assessment else 0.35
    return get_calibration_analysis(prob)

@router.get("/applications/{id}/stability")
def get_application_stability(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    return get_feature_stability_analysis()

@router.post("/applications/{id}/scenario")
def run_what_if_scenario(id: int, payload: ScenarioRequest, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    base_ml_data = extract_applicant_ml_dict(app)

    # Filter non-None overrides
    overrides = {k: v for k, v in payload.dict().items() if v is not None}
    scenario_result = evaluate_scenario(base_ml_data, overrides)

    # Persist scenario history if assessment exists
    assessment = db.query(Assessment).filter(Assessment.application_id == id).first()
    if assessment:
        try:
            history = json.loads(assessment.scenario_history_json or "[]")
        except Exception:
            history = []

        history_entry = {
            "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S"),
            "changes": overrides,
            "resulting_score": scenario_result["scenario_score"],
            "delta_points": scenario_result["delta_points"],
            "effect": scenario_result["effect"]
        }
        history.insert(0, history_entry)
        assessment.scenario_history_json = json.dumps(history[:10])
        db.commit()

    return scenario_result

@router.get("/governance/metadata")
@router.get("/model-insights")
@router.get("/ml/model-insights")
def get_global_governance_metadata():
    """Returns high-level training and governance metrics."""
    return get_governance_metadata()
