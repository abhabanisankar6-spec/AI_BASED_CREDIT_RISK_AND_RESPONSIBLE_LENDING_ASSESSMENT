import math
from .predict import predict_credit_risk

def calculate_ai_recommended_loan_amount(applicant_data: dict, risk_prediction: dict) -> dict:
    """
    Computes an explainable AI Recommended Loan Amount based on:
    - Requested Loan Amount & Duration
    - Borrower Net Disposable Income & Debt Obligations (FOIR capacity)
    - ML Risk Score & Default Probability
    - Liquidity Buffers (Checking Account & Savings Reserves)
    - Historical Credit Track Record

    Returns decision-support recommendation with transparent reasoning.
    """
    req_amount = float(applicant_data.get("credit_amount") or applicant_data.get("requested_amount") or 500000.0)
    duration = int(applicant_data.get("duration") or applicant_data.get("loan_duration") or 24)
    monthly_income = float(applicant_data.get("monthly_income") or 75000.0)
    monthly_expenses = float(applicant_data.get("monthly_expenses") or (monthly_income * 0.35))
    existing_debts = float(applicant_data.get("existing_debts") or 0.0)
    
    risk_score = int(risk_prediction.get("risk_score", 40))
    risk_prob = float(risk_prediction.get("risk_probability", 0.40))
    risk_category = risk_prediction.get("risk_category", "MODERATE RISK")
    
    checking = str(applicant_data.get("checking_status", "0<=X<200"))
    savings = str(applicant_data.get("savings_status", "100<=X<500"))
    credit_hist = str(applicant_data.get("credit_history", "existing paid"))

    # 1. Debt-service Capacity (Fixed Obligation to Income Ratio ~ 45%)
    max_allowable_emi = max((monthly_income * 0.45) - existing_debts, monthly_income * 0.12)
    
    # Present value of annuity formula at standard 10.5% p.a.
    annual_rate = 0.105
    monthly_rate = annual_rate / 12.0
    tenure_months = max(duration, 6)
    
    if monthly_rate > 0:
        pv_capacity = max_allowable_emi * (1.0 - math.pow(1.0 + monthly_rate, -tenure_months)) / monthly_rate
    else:
        pv_capacity = max_allowable_emi * tenure_months

    # 2. Risk Tier Multipliers
    if risk_score <= 25:
        risk_multiplier = 1.00 # Prime borrower: Full requested amount eligible
        tier_desc = "Prime Low-Risk tier with excellent repayment probability"
    elif risk_score <= 40:
        risk_multiplier = 0.95
        tier_desc = "Stable Low-to-Moderate risk profile with healthy financial coverage"
    elif risk_score <= 55:
        risk_multiplier = 0.85
        tier_desc = "Moderate Risk profile with manageable debt obligations"
    elif risk_score <= 70:
        risk_multiplier = 0.70
        tier_desc = "Elevated Risk tier requiring disciplined leverage control"
    else:
        risk_multiplier = 0.50
        tier_desc = "High-Risk tier indicating constrained debt-service safety margin"

    # 3. Liquidity Adjustments (Savings and Checking status)
    liquidity_adjustment = 1.0
    if savings in [">=1000", "500<=X<1000"]:
        liquidity_adjustment += 0.05
    elif savings in ["<100", "no known savings"]:
        liquidity_adjustment -= 0.05

    if checking == ">=200":
        liquidity_adjustment += 0.05
    elif checking == "<0":
        liquidity_adjustment -= 0.08

    # 4. Compute Raw Recommended Amount
    # Sized strictly by borrower's verified debt service repayment capacity (pv_capacity)
    affordable_capacity = pv_capacity * risk_multiplier * liquidity_adjustment
    raw_recommended = min(req_amount, affordable_capacity)
    raw_recommended = max(raw_recommended, 0.0)

    # Clean rounding to nearest 5,000 (or nearest 500 for small test amounts)
    if req_amount >= 50000:
        recommended_amount = round(raw_recommended / 5000.0) * 5000.0
    else:
        recommended_amount = round(raw_recommended / 500.0) * 500.0

    # Ensure recommended amount is at most requested amount and non-negative
    recommended_amount = min(max(recommended_amount, 0.0), req_amount)

    # 5. Formulate transparent Underwriting Reasoning
    estimated_emi = round((recommended_amount * monthly_rate) / (1.0 - math.pow(1.0 + monthly_rate, -tenure_months))) if monthly_rate > 0 else 0
    dti_percentage = round(((existing_debts + estimated_emi) / monthly_income) * 100, 1) if monthly_income > 0 else 35.0
    disposable_income = max(0.0, monthly_income - monthly_expenses)

    reasons = []
    bullet_points = []

    # 1. Tier and Risk Overview
    reasons.append(f"Applicant presents a {tier_desc} (Risk Score: {risk_score}/100, Default Probability: {round(risk_prob*100, 1)}%).")
    bullet_points.append({
        "label": "Credit Risk Profile",
        "type": "positive" if risk_score <= 35 else "neutral" if risk_score <= 65 else "caution",
        "text": f"{risk_category} tier ({risk_score}/100 Risk Score, {round(risk_prob*100, 1)}% default probability)."
    })
    
    # 2. Sizing and Disposable Income
    if recommended_amount >= req_amount:
        key_takeaway = f"Full ₹{int(req_amount):,} Loan Sizing Approved"
        reasons.append(f"Full requested amount of ₹{int(req_amount):,} is fully supported by the borrower's monthly disposable income (₹{int(disposable_income):,}) and projected debt-to-income ratio ({dti_percentage}%).")
        bullet_points.append({
            "label": "Repayment Capacity",
            "type": "positive",
            "text": f"Monthly disposable income (₹{int(disposable_income):,}) provides ample room for the estimated ₹{int(estimated_emi):,}/month EMI."
        })
    else:
        key_takeaway = f"Prudentially Sized to ₹{int(recommended_amount):,} ({int(round(recommended_amount/req_amount*100))}% of requested ₹{int(req_amount):,})"
        reasons.append(f"Recommended amount is optimized to ₹{int(recommended_amount):,} (from requested ₹{int(req_amount):,}) to ensure monthly EMI of ~₹{int(estimated_emi):,} maintains a safe Debt-to-Income buffer at {dti_percentage}%.")
        bullet_points.append({
            "label": "Repayment Capacity",
            "type": "caution",
            "text": f"Sized to maintain affordable monthly EMI (~₹{int(estimated_emi):,}/mo) relative to net cash flow."
        })

    # 3. Debt Ratio
    bullet_points.append({
        "label": "Debt-to-Income (DTI)",
        "type": "positive" if dti_percentage <= 35 else "caution",
        "text": f"Total debt obligations consume {dti_percentage}% of monthly income (standard bank ceiling is 45%)."
    })

    # 4. Liquidity
    if savings in [">=1000", "500<=X<1000"]:
        reasons.append("Strong savings reserves provide robust secondary liquidity buffer.")
        bullet_points.append({
            "label": "Liquidity Buffer",
            "type": "positive",
            "text": "Healthy savings account balance provides an emergency repayment reserve."
        })
    elif checking == "<0":
        reasons.append("Overdrawn checking history suggests conservative exposure limit.")
        bullet_points.append({
            "label": "Liquidity Buffer",
            "type": "caution",
            "text": "Overdrawn checking history requires prudent loan exposure."
        })

    rationale_text = " ".join(reasons)

    return {
        "requested_amount": req_amount,
        "recommended_amount": recommended_amount,
        "estimated_monthly_emi": estimated_emi,
        "projected_dti_ratio": dti_percentage,
        "monthly_income": monthly_income,
        "monthly_expenses": monthly_expenses,
        "monthly_disposable_income": disposable_income,
        "risk_tier": risk_category,
        "risk_score": risk_score,
        "risk_probability": round(risk_prob * 100, 2),
        "key_takeaway": key_takeaway,
        "bullet_points": bullet_points,
        "rationale": rationale_text,
        "disclaimer": "AI Recommended Loan Amount is provided as institutional decision-support guidance. The final credit sanction and approved amount remain under the sole authority of the Loan Officer."
    }


def evaluate_scenario(base_data: dict, scenario_overrides: dict) -> dict:
    """
    Evaluates Future Risk Scenario against the XGBoost credit risk model.
    Considers applicant's current and historical loan details:
    - Current loan details (requested loan amount, loan duration, loan purpose)
    - Previous loan/credit history & repayment behavior
    - Existing/outstanding loans & credit lines
    - Account balance & savings balance
    - Financial debt obligations & income

    Returns:
    - External Overview: Future Risk Level, Risk Score/Probability, Key factors, Short explanation.
    - Scenario Comparison Analysis: Demonstrates Change in condition -> Change in predicted risk.
    """
    # 1. Baseline prediction (Current Situation)
    baseline_result = predict_credit_risk(base_data)
    original_score = baseline_result["risk_score"]
    original_category = baseline_result["risk_category"]

    # 2. Dynamic Custom Scenario prediction
    modified_data = base_data.copy()
    modified_data.update(scenario_overrides)
    scenario_result = predict_credit_risk(modified_data)

    scenario_score = scenario_result["risk_score"]
    scenario_category = scenario_result["risk_category"]
    delta_score = scenario_score - original_score

    # 3. Key Factors Considered (Formatted for external overview without exposing raw code internals)
    curr_amount = float(base_data.get("credit_amount") or base_data.get("requested_amount") or 0)
    curr_duration = int(base_data.get("duration") or base_data.get("loan_duration") or 0)
    curr_purpose = str(base_data.get("purpose", "new car")).title()
    curr_credit_hist = str(base_data.get("credit_history", "existing paid")).replace("_", " ").title()
    curr_checking = str(base_data.get("checking_status", "<0"))
    curr_savings = str(base_data.get("savings_status", "<100"))
    curr_credits = int(base_data.get("existing_credits", 1))

    checking_label_map = {
        ">=200": "Healthy Positive (>= ₹20,000)",
        "0<=X<200": "Moderate Balance (₹1 - ₹20,000)",
        "<0": "Overdrawn / Negative Balance (< ₹0)",
        "no checking": "No Active Checking Account"
    }
    savings_label_map = {
        ">=1000": "High Savings Buffer (>= ₹1,00,000)",
        "500<=X<1000": "Substantial Savings (₹50k - ₹1,00,000)",
        "100<=X<500": "Modest Savings (₹10k - ₹50,000)",
        "<100": "Minimal Savings (< ₹10,000)",
        "no known savings": "No Known Savings Balance"
    }

    key_factors_considered = [
        {"factor": "Requested Loan Amount", "value": f"₹{int(curr_amount):,}", "impact": "Direct exposure sizing"},
        {"factor": "Loan Tenure & Duration", "value": f"{curr_duration} Months", "impact": "Amortization & debt service horizon"},
        {"factor": "Loan Purpose", "value": curr_purpose, "impact": "Asset collateralization & utility profile"},
        {"factor": "Credit Repayment History", "value": curr_credit_hist, "impact": "Historical default track record"},
        {"factor": "Existing Loan Accounts", "value": f"{curr_credits} Active Credit Line(s)", "impact": "Current outstanding debt burden"},
        {"factor": "Checking Account Balance", "value": checking_label_map.get(curr_checking, curr_checking), "impact": "Day-to-day liquidity health"},
        {"factor": "Savings & Reserves", "value": savings_label_map.get(curr_savings, curr_savings), "impact": "Safety margin against income shocks"}
    ]

    # Narrative explanation
    changes_desc = []
    for key, val in scenario_overrides.items():
        old_val = base_data.get(key)
        if old_val != val:
            display_k = key.replace("_", " ").title()
            changes_desc.append(f"{display_k}: {old_val} → {val}")

    if delta_score < 0:
        effect = "Risk Reduced"
        effect_color = "emerald"
        narrative = f"Modifications improved future risk profile by {abs(delta_score)} points ({original_category} → {scenario_category}). Reduced exposure and stronger liquidity lower default probability."
    elif delta_score > 0:
        effect = "Risk Increased"
        effect_color = "rose"
        narrative = f"Modifications increased future risk score by +{delta_score} points ({original_category} → {scenario_category}). Higher loan exposure or extended tenure increases debt-servicing strain."
    else:
        effect = "No Net Change"
        effect_color = "slate"
        narrative = "Modifications produced no significant shift in predicted future risk score."

    # 4. Preset Scenario Comparison Matrix (Change in condition -> Change in predicted risk)
    # Scenario A: Increase Loan Amount (+30%)
    scen_a_data = base_data.copy()
    scen_a_amount = round(curr_amount * 1.30)
    scen_a_data["credit_amount"] = scen_a_amount
    scen_a_res = predict_credit_risk(scen_a_data)

    # Scenario B: Reduce Loan Amount (-30%)
    scen_b_data = base_data.copy()
    scen_b_amount = round(curr_amount * 0.70)
    scen_b_data["credit_amount"] = scen_b_amount
    scen_b_res = predict_credit_risk(scen_b_data)

    # Scenario C: Extended Tenure (+12 Months)
    scen_c_data = base_data.copy()
    scen_c_data["duration"] = curr_duration + 12
    scen_c_res = predict_credit_risk(scen_c_data)

    # Scenario D: Enhanced Savings / Liquidity Buffer
    scen_d_data = base_data.copy()
    scen_d_data["savings_status"] = ">=1000"
    scen_d_data["checking_status"] = ">=200"
    scen_d_res = predict_credit_risk(scen_d_data)

    scenario_comparisons = [
        {
            "id": "current",
            "name": "Current Situation (Baseline)",
            "condition": f"Requested Loan: ₹{int(curr_amount):,}, Tenure: {curr_duration} Mo",
            "loan_amount": curr_amount,
            "duration": curr_duration,
            "future_risk_level": original_category,
            "future_risk_score": original_score,
            "risk_probability": round(baseline_result["risk_probability"] * 100, 1),
            "delta_points": 0,
            "effect": "Baseline",
            "badge_color": baseline_result["badge_color"],
            "summary": "Current requested terms and declared financials."
        },
        {
            "id": "scenario_a",
            "name": "Scenario A — Increase Loan Amount (+30%)",
            "condition": f"Requested Loan: ₹{int(scen_a_amount):,} (+30%)",
            "loan_amount": scen_a_amount,
            "duration": curr_duration,
            "future_risk_level": scen_a_res["risk_category"],
            "future_risk_score": scen_a_res["risk_score"],
            "risk_probability": round(scen_a_res["risk_probability"] * 100, 1),
            "delta_points": scen_a_res["risk_score"] - original_score,
            "effect": "Risk Increased" if scen_a_res["risk_score"] > original_score else "Stable",
            "badge_color": scen_a_res["badge_color"],
            "summary": "Higher principal burden increases credit leverage and monthly EMI commitment."
        },
        {
            "id": "scenario_b",
            "name": "Scenario B — Reduce Loan Amount (-30%)",
            "condition": f"Requested Loan: ₹{int(scen_b_amount):,} (-30%)",
            "loan_amount": scen_b_amount,
            "duration": curr_duration,
            "future_risk_level": scen_b_res["risk_category"],
            "future_risk_score": scen_b_res["risk_score"],
            "risk_probability": round(scen_b_res["risk_probability"] * 100, 1),
            "delta_points": scen_b_res["risk_score"] - original_score,
            "effect": "Risk Reduced" if scen_b_res["risk_score"] < original_score else "Stable",
            "badge_color": scen_b_res["badge_color"],
            "summary": "Lower loan size reduces debt-to-income stress and strengthens repayment ease."
        },
        {
            "id": "scenario_c",
            "name": "Scenario C — Extend Loan Tenure (+12 Months)",
            "condition": f"Tenure: {curr_duration + 12} Months (+12 Mo)",
            "loan_amount": curr_amount,
            "duration": curr_duration + 12,
            "future_risk_level": scen_c_res["risk_category"],
            "future_risk_score": scen_c_res["risk_score"],
            "risk_probability": round(scen_c_res["risk_probability"] * 100, 1),
            "delta_points": scen_c_res["risk_score"] - original_score,
            "effect": "Risk Shift" if scen_c_res["risk_score"] != original_score else "Neutral",
            "badge_color": scen_c_res["badge_color"],
            "summary": "Lower monthly installment but extends term exposure across macro cycles."
        },
        {
            "id": "scenario_d",
            "name": "Scenario D — Enhanced Savings & Balance",
            "condition": "High Savings Buffer (>= ₹1 Lakh) & Healthy Checking",
            "loan_amount": curr_amount,
            "duration": curr_duration,
            "future_risk_level": scen_d_res["risk_category"],
            "future_risk_score": scen_d_res["risk_score"],
            "risk_probability": round(scen_d_res["risk_probability"] * 100, 1),
            "delta_points": scen_d_res["risk_score"] - original_score,
            "effect": "Risk Reduced" if scen_d_res["risk_score"] < original_score else "Stable",
            "badge_color": scen_d_res["badge_color"],
            "summary": "Enhanced liquidity reserves substantially mitigate vulnerability to income shocks."
        }
    ]

    # 5. AI Recommended Loan Amount
    ai_recommendation = calculate_ai_recommended_loan_amount(base_data, baseline_result)

    return {
        # Future Risk Overview
        "future_risk_overview": {
            "future_risk_level": scenario_category,
            "future_risk_score": scenario_score,
            "risk_probability": round(scenario_result["risk_probability"] * 100, 1),
            "badge_color": scenario_result["badge_color"],
            "key_factors_considered": key_factors_considered,
            "short_explanation": narrative
        },
        # Scenario Comparison Analysis
        "scenario_comparison": scenario_comparisons,
        # Active Custom Simulation Result
        "original_prediction": baseline_result,
        "scenario_prediction": scenario_result,
        "original_score": original_score,
        "scenario_score": scenario_score,
        "delta_points": delta_score,
        "effect": effect,
        "effect_color": effect_color,
        "changes_applied": scenario_overrides,
        "changes_summary": ", ".join(changes_desc) if changes_desc else "No parameters altered",
        "narrative": narrative,
        # AI Recommendation
        "ai_recommendation": ai_recommendation
    }
