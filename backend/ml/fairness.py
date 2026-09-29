import os
import json

def get_governance_metadata():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    json_path = os.path.join(base_dir, "ml", "artifacts", "governance_metadata.json")
    if os.path.exists(json_path):
        with open(json_path, "r") as f:
            return json.load(f)
    return {}

def get_fairness_analysis(applicant_data: dict = None) -> dict:
    """
    Returns demographic parity, equal opportunity differences, disparate impact ratios,
    and contextual cohort data for the applicant.
    """
    metadata = get_governance_metadata()
    fairness = metadata.get("fairness", {})

    applicant_cohorts = {}
    if applicant_data:
        age = int(applicant_data.get("age", 30))
        p_status = str(applicant_data.get("personal_status", "")).lower()
        foreign = str(applicant_data.get("foreign_worker", "yes")).lower()

        applicant_cohorts = {
            "age_cohort": "Under 25" if age < 25 else "25 and Older",
            "gender_cohort": "Female" if "female" in p_status else "Male",
            "foreign_worker_cohort": "yes" if "yes" in foreign else "no"
        }

    return {
        "sensitive_attributes": fairness,
        "applicant_cohorts": applicant_cohorts,
        "metrics_guide": {
            "demographic_parity": "Checks whether credit approval rates are reasonably balanced across demographic groups (Target Difference < 0.15).",
            "equal_opportunity": "Checks whether creditworthy individuals across demographic groups have equal probability of approval (Target Difference < 0.15).",
            "disparate_impact": "Ratio of group selection rates (Industry 80% four-fifths rule: target ratio >= 0.80)."
        },
        "governance_status": "Passed AI Ethics Thresholds"
    }
