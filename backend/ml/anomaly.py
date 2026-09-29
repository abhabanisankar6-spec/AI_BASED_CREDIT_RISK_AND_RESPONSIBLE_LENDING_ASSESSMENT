import pandas as pd
import numpy as np
from .predict import get_ml_artifacts
from .preprocessing import CreditPreprocessor, format_feature_name

def detect_anomalies(applicant_data: dict) -> dict:
    """
    Evaluates applicant feature vector against the Isolation Forest trained on reference dataset.
    Returns anomaly score, normality status, deviating dimensions, and responsible guidance.
    """
    artifacts = get_ml_artifacts()
    preprocessor: CreditPreprocessor = artifacts["preprocessor"]
    iso_forest = artifacts["iso_forest"]

    df = pd.DataFrame([applicant_data])
    X_encoded = preprocessor.transform(df)

    # Isolation forest decision function (negative = more anomalous)
    decision_score = float(iso_forest.decision_function(X_encoded)[0])
    raw_score = float(iso_forest.score_samples(X_encoded)[0]) # roughly in [-0.8, -0.3]
    
    # Normalized Anomaly Index (0 to 100, where higher means more unusual)
    # Decision score typical range: -0.25 (highly anomalous) to +0.25 (typical)
    anomaly_index = int(np.clip((0.15 - decision_score) / 0.30 * 100, 0, 100))
    is_anomaly = bool(decision_score < 0.0 or anomaly_index > 65)

    # Find which numerical dimensions deviate significantly
    deviations = []
    duration = float(applicant_data.get("duration", 0))
    credit_amount = float(applicant_data.get("credit_amount", 0))
    age = float(applicant_data.get("age", 0))
    income = float(applicant_data.get("monthly_income", 0))
    expenses = float(applicant_data.get("monthly_expenses", 0))

    if credit_amount > 10000:
        deviations.append({
            "dimension": "Requested Loan Principal",
            "observation": f"Requested loan size (₹{credit_amount:,.0f}) is higher than standard retail ticket sizes for this income tier."
        })
    if duration > 48:
        deviations.append({
            "dimension": "Loan Tenure Duration",
            "observation": f"Extended tenure ({duration} months) exceeds typical 12–36 month benchmark schedules."
        })
    if income > 0 and (credit_amount / (income * 12 + 1e-5)) > 3.0:
        deviations.append({
            "dimension": "Loan-to-Annual-Income Ratio",
            "observation": "High leverage requested relative to declared annual cash flow."
        })
    if age > 68 or (age > 0 and age < 20):
        deviations.append({
            "dimension": "Applicant Age & Working Span",
            "observation": f"Applicant age ({age} years) warrants verification of retirement or employment continuity."
        })

    if is_anomaly:
        status = "Application Review Recommended"
        badge = "warning"
        advisories = [
            "Applicant financial attributes exhibit unusual variances compared to typical approved loan cohorts.",
            "Supplementary document verification recommended (e.g., latest ITR, salary slips, or co-guarantor).",
            "Note: Consistency flags highlight profile variance and are intended for loan officer review, not automated rejection."
        ]
    else:
        status = "Standard Application Profile"
        badge = "normal"
        advisories = [
            "Applicant financial profile parameters conform to standard retail lending portfolio benchmarks.",
            "No unusual risk variances or documentation inconsistencies detected."
        ]

    return {
        "is_anomaly": is_anomaly,
        "status": status,
        "badge": badge,
        "anomaly_index": anomaly_index,
        "decision_score": round(decision_score, 4),
        "raw_score": round(raw_score, 4),
        "deviating_dimensions": deviations,
        "advisory_notes": advisories,
        "disclaimer": "Automated application consistency screening designed for institutional decision-support and qualitative verification."
    }
