import sys
from . import preprocessing
sys.modules["preprocessing"] = preprocessing
from .preprocessing import CreditPreprocessor, format_feature_name
from .predict import predict_credit_risk
from .explain import explain_prediction
from .anomaly import detect_anomalies
from .fairness import get_fairness_analysis
from .calibration import get_calibration_analysis
from .stability import get_feature_stability_analysis
from .scenario import evaluate_scenario, calculate_ai_recommended_loan_amount

__all__ = [
    "CreditPreprocessor",
    "format_feature_name",
    "predict_credit_risk",
    "explain_prediction",
    "detect_anomalies",
    "get_fairness_analysis",
    "get_calibration_analysis",
    "get_feature_stability_analysis",
    "evaluate_scenario",
    "calculate_ai_recommended_loan_amount"
]
