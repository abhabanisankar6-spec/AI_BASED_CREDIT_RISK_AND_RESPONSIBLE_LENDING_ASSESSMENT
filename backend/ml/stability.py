from .fairness import get_governance_metadata

def get_feature_stability_analysis() -> dict:
    """
    Returns feature stability evaluation computed from 5-fold cross-validation importance variance.
    """
    metadata = get_governance_metadata()
    stability_records = metadata.get("feature_stability", [])

    summary = {
        "stable_features_count": sum(1 for r in stability_records if r["stability_status"] == "Stable"),
        "moderate_features_count": sum(1 for r in stability_records if r["stability_status"] == "Moderate"),
        "variable_features_count": sum(1 for r in stability_records if r["stability_status"] == "Variable"),
        "total_analyzed": len(stability_records)
    }

    return {
        "features": stability_records,
        "summary": summary,
        "explanation": (
            "Feature stability assesses whether key credit risk drivers remain consistent across different data splits. "
            "Low variation across 5 validation folds confirms that model decisions are rooted in robust economic signals "
            "rather than sampling noise."
        )
    }
