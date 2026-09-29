import pandas as pd
import numpy as np
from .predict import get_ml_artifacts
from .preprocessing import CreditPreprocessor, format_feature_name

def explain_prediction(applicant_data: dict) -> dict:
    """
    Computes individual SHAP attribution values for a given applicant.
    Categorizes into factors increasing risk and factors reducing risk with human-readable labels.
    """
    artifacts = get_ml_artifacts()
    preprocessor: CreditPreprocessor = artifacts["preprocessor"]
    shap_explainer = artifacts["shap_explainer"]
    
    df = pd.DataFrame([applicant_data])
    X_encoded = preprocessor.transform(df)
    
    # Calculate SHAP values
    shap_values = shap_explainer.shap_values(X_encoded)
    
    # Handle binary classification shape
    if isinstance(shap_values, list):
        # Index 1 corresponds to class 1 (default / high risk)
        sv = shap_values[1][0] if len(shap_values) > 1 else shap_values[0][0]
    elif len(shap_values.shape) == 2:
        sv = shap_values[0]
    else:
        sv = shap_values[0, :, 1] if shap_values.shape[-1] == 2 else shap_values[0]

    base_value = float(shap_explainer.expected_value[1] if isinstance(shap_explainer.expected_value, (list, np.ndarray)) else shap_explainer.expected_value)

    feature_names = preprocessor.feature_names
    contributions = []

    for i, fname in enumerate(feature_names):
        shap_val = float(sv[i])
        raw_val = X_encoded.iloc[0, i]
        
        # Include non-zero features or active categorical one-hots
        if abs(shap_val) > 0.005 or raw_val > 0:
            display_name = format_feature_name(fname, preprocessor)
            contributions.append({
                "raw_feature": fname,
                "display_name": display_name,
                "shap_value": round(shap_val, 4),
                "feature_value": float(raw_val),
                "impact": "increases_risk" if shap_val > 0 else "reduces_risk"
            })

    # Sort contributions by absolute SHAP value
    contributions.sort(key=lambda x: abs(x["shap_value"]), reverse=True)

    increasing_risk = [c for c in contributions if c["shap_value"] > 0][:6]
    reducing_risk = [c for c in contributions if c["shap_value"] < 0][:6]

    # Narrative explanation generation
    top_inc_names = [c["display_name"] for c in increasing_risk[:2]]
    top_red_names = [c["display_name"] for c in reducing_risk[:2]]

    narrative_parts = []
    if top_inc_names:
        narrative_parts.append(f"Primary risk drivers elevating exposure include {', '.join(top_inc_names)}.")
    if top_red_names:
        narrative_parts.append(f"Key mitigating strengths supporting creditworthiness include {', '.join(top_red_names)}.")
    if not narrative_parts:
        narrative_parts.append("Applicant profile metrics conform closely to standard baseline portfolio averages.")

    return {
        "base_value": round(base_value, 4),
        "total_shap_sum": round(float(np.sum(sv)), 4),
        "factors_increasing_risk": increasing_risk,
        "factors_reducing_risk": reducing_risk,
        "all_contributions": contributions[:12],
        "narrative": " ".join(narrative_parts)
    }
