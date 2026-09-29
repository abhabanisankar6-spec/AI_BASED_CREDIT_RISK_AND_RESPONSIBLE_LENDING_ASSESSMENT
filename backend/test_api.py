import sys
import os
from fastapi.testclient import TestClient

# Add project root to sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.main import app

client = TestClient(app)

def test_full_pipeline():
    print("=== Testing Finexa AI Backend & ML Pipeline ===")

    # 1. Health check
    res = client.get("/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print("[PASS] Health check OK")

    # 2. Officer Login
    login_res = client.post("/auth/login", json={"employee_id": "EMP-2026", "password": "emp@2026"})
    assert login_res.status_code == 200, f"Login failed: {login_res.text}"
    officer_data = login_res.json()
    print(f"[PASS] Officer Login OK: {officer_data['name']} ({officer_data['employee_id']})")

    # 2.1 Customer Database Lookup (Auto-Fill Feature)
    cust_res = client.get("/customers/search", params={"account_number": "ACC-78901234", "ifsc_code": "SBIN0001234"})
    assert cust_res.status_code == 200, f"Customer search failed: {cust_res.text}"
    cust_data = cust_res.json()
    assert cust_data["full_name"] == "Rahul Sharma"
    print(f"[PASS] Customer DB Lookup OK: Found {cust_data['full_name']} ({cust_data['account_number']} / {cust_data['ifsc_code']})")

    # 2.2 Customer Lookup Not Found Test
    not_found_res = client.get("/customers/search", params={"account_number": "INVALID-9999", "ifsc_code": "INVALID001"})
    assert not_found_res.status_code == 404, "Non-existing customer should return 404"
    print("[PASS] Customer DB 404 Error Handling OK for unknown customer")

    # 2.3 Sample Customers List
    samples_res = client.get("/customers/samples")
    assert samples_res.status_code == 200
    samples = samples_res.json()
    assert len(samples) >= 3
    print(f"[PASS] Sample Customers List OK: {len(samples)} pre-seeded banking profiles available")

    # 3. Demo Profiles
    demo_res = client.get("/applications/demo/profiles")
    assert demo_res.status_code == 200
    profiles = demo_res.json()
    assert len(profiles) >= 3
    assert profiles[0]["account_number"] == "ACC-78901234"
    assert profiles[0]["ifsc_code"] == "SBIN0001234"
    assert profiles[1]["account_number"] == "ACC-45678901"
    assert profiles[1]["ifsc_code"] == "HDFC0004567"
    assert profiles[2]["account_number"] == "ACC-12345678"
    assert profiles[2]["ifsc_code"] == "ICIC0008901"
    print(f"[PASS] Demo Profiles Loaded: {len(profiles)} profiles ready with simulated banking identity (ACC / IFSC)")

    # 4. Create Application (Using Customer Auto-Fill parameters + Manual Loan Request)
    create_res = client.post("/applications", json={
        "account_number": cust_data["account_number"],
        "ifsc_code": cust_data["ifsc_code"],
        "applicant": {
            "full_name": cust_data["full_name"],
            "age": cust_data["age"],
            "gender": cust_data["gender"],
            "marital_status": cust_data["marital_status"],
            "employment_status": cust_data["employment_status"],
            "occupation": cust_data["occupation"],
            "years_employed": cust_data["years_employed"],
            "phone": cust_data["phone"],
            "housing": cust_data["housing"],
            "dependents": cust_data["dependents"],
            "personal_status": cust_data["personal_status"]
        },
        "financial_info": {
            "monthly_income": cust_data["monthly_income"],
            "monthly_expenses": cust_data["monthly_expenses"],
            "existing_debts": cust_data["existing_debts"],
            "requested_amount": 5000.0,
            "loan_duration": 24,
            "purpose": "new car",
            "checking_status": cust_data["checking_status"],
            "savings_status": cust_data["savings_status"],
            "credit_history": cust_data["credit_history"],
            "installment_commitment": cust_data["installment_commitment"],
            "residence_since": cust_data["residence_since"],
            "property_magnitude": cust_data["property_magnitude"],
            "other_parties": cust_data["other_parties"],
            "existing_credits": cust_data["existing_credits"],
            "job": cust_data["job"],
            "num_dependents": cust_data["num_dependents"],
            "own_telephone": cust_data["own_telephone"],
            "foreign_worker": cust_data["foreign_worker"]
        }
    })
    assert create_res.status_code == 200, f"App creation failed: {create_res.text}"
    app_info = create_res.json()
    app_pk = app_info["id"]
    app_id = app_info["application_id"]
    print(f"[PASS] Application Created: {app_id} (PK: {app_pk}) with Account Number {app_info['account_number']}")

    # 4.1 Update Application (PUT test)
    update_res = client.put(f"/applications/{app_pk}", json={
        "account_number": cust_data["account_number"],
        "ifsc_code": cust_data["ifsc_code"],
        "applicant": {
            "full_name": cust_data["full_name"],
            "age": cust_data["age"],
            "gender": cust_data["gender"],
            "marital_status": cust_data["marital_status"],
            "employment_status": cust_data["employment_status"],
            "occupation": cust_data["occupation"],
            "years_employed": cust_data["years_employed"],
            "phone": cust_data["phone"],
            "housing": cust_data["housing"],
            "dependents": cust_data["dependents"],
            "personal_status": cust_data["personal_status"]
        },
        "financial_info": {
            "monthly_income": cust_data["monthly_income"],
            "monthly_expenses": cust_data["monthly_expenses"],
            "existing_debts": cust_data["existing_debts"],
            "requested_amount": 500000.0,
            "loan_duration": 24,
            "purpose": "auto",
            "checking_status": cust_data["checking_status"],
            "savings_status": cust_data["savings_status"],
            "credit_history": cust_data["credit_history"],
            "installment_commitment": cust_data["installment_commitment"],
            "residence_since": cust_data["residence_since"],
            "property_magnitude": cust_data["property_magnitude"],
            "other_parties": cust_data["other_parties"],
            "existing_credits": cust_data["existing_credits"],
            "job": cust_data["job"],
            "num_dependents": cust_data["num_dependents"],
            "own_telephone": cust_data["own_telephone"],
            "foreign_worker": cust_data["foreign_worker"]
        }
    })
    assert update_res.status_code == 200, f"App update failed: {update_res.text}"
    print(f"[PASS] Application Update (PUT /applications/{app_pk}) OK")

    # 5. Document Verification
    verify_res = client.post(f"/applications/{app_pk}/verification", json={
        "document_type": "Salary Slip / Bank Statement",
        "document_name": "Certified_Salary_Slip_Q2_2026.pdf",
        "declared_income": 95000.0,
        "extracted_income": 95000.0,
        "declared_amount": 5000.0,
        "extracted_amount": 5000.0,
        "notes": "Verified against institutional salary account statements."
    })
    assert verify_res.status_code == 200, f"Verification failed: {verify_res.text}"
    verify_data = verify_res.json()
    print(f"[PASS] Verification OK: {verify_data['consistency_status']} (Discrepancy: {verify_data['discrepancy_percentage']}%)")

    # 6. AI Credit Risk Prediction (XGBoost) + AI Recommendation
    predict_res = client.post(f"/applications/{app_pk}/predict")
    assert predict_res.status_code == 200, f"Prediction failed: {predict_res.text}"
    pred_response = predict_res.json()
    pred_data = pred_response["prediction"]
    ai_rec = pred_response["ai_recommendation"]
    print(f"[PASS] XGBoost Risk Prediction OK: Score {pred_data['risk_score']}/100, Category: {pred_data['risk_category']}")
    print(f"[PASS] AI Recommended Loan Amount OK: Requested ₹{ai_rec['requested_amount']:,} → Recommended ₹{ai_rec['recommended_amount']:,}")
    print(f"       Rationale: {ai_rec['rationale']}")

    # 7. SHAP Explainability
    shap_res = client.get(f"/applications/{app_pk}/explanation")
    assert shap_res.status_code == 200, f"SHAP failed: {shap_res.text}"
    shap_data = shap_res.json()
    print(f"[PASS] SHAP Explainability OK: {len(shap_data['factors_increasing_risk'])} increasing, {len(shap_data['factors_reducing_risk'])} reducing factors")

    # 8. Anomaly Detection (Isolation Forest)
    anomaly_res = client.get(f"/applications/{app_pk}/anomaly")
    assert anomaly_res.status_code == 200, f"Anomaly failed: {anomaly_res.text}"
    anomaly_data = anomaly_res.json()
    print(f"[PASS] Isolation Forest Anomaly OK: Status: {anomaly_data['status']} (Index: {anomaly_data['anomaly_index']}/100)")

    # 9. Fairness Analysis
    fairness_res = client.get(f"/applications/{app_pk}/fairness")
    assert fairness_res.status_code == 200
    fairness_data = fairness_res.json()
    print(f"[PASS] Fairness Audit OK: Demographic Parity Audited")

    # 10. Prediction Calibration
    calib_res = client.get(f"/applications/{app_pk}/calibration")
    assert calib_res.status_code == 200
    calib_data = calib_res.json()
    print(f"[PASS] Calibration OK: Brier Score: {calib_data['brier_score']}")

    # 11. Feature Stability
    stability_res = client.get(f"/applications/{app_pk}/stability")
    assert stability_res.status_code == 200
    stab_data = stability_res.json()
    print(f"[PASS] Feature Stability OK: {stab_data['summary']['stable_features_count']} Stable features")

    # 12. Future Risk Scenario Simulator & Comparison Analysis
    scenario_res = client.post(f"/applications/{app_pk}/scenario", json={
        "requested_amount": 7500.0,
        "loan_duration": 36,
        "savings_status": ">=1000"
    })
    assert scenario_res.status_code == 200
    sc_data = scenario_res.json()
    assert "scenario_comparison" in sc_data
    assert len(sc_data["scenario_comparison"]) >= 3
    print(f"[PASS] Future Risk Scenario Comparison OK: {len(sc_data['scenario_comparison'])} Comparative Scenarios Evaluated")
    for sc in sc_data["scenario_comparison"][:3]:
        print(f"       • {sc['name']}: Score {sc['future_risk_score']} ({sc['future_risk_level']}, Delta: {sc['delta_points']:+d} pts)")

    # 13. Officer Final Decision (Approve / Reject / Withdrawal + Approved Amount + Remarks)
    decision_res = client.post(f"/applications/{app_pk}/decision", json={
        "decision": "Approve",
        "officer_approved_amount": 4800.0,
        "officer_remarks": "Approved with prime terms given excellent repayment history, low debt-service ratio, and verified employer credentials.",
        "interest_rate_offered": 9.75,
        "collateral_requirement": "Standard Lien"
    })
    assert decision_res.status_code == 200
    dec_data = decision_res.json()
    print(f"[PASS] Officer Decision Recorded OK: {dec_data['officer_decision']} | Approved Amount: ₹{dec_data['officer_approved_amount']:,} at {dec_data['interest_rate_offered']}%")

    # 14. Full Consolidated Report (Includes all new sections)
    report_res = client.get(f"/applications/{app_pk}/report")
    assert report_res.status_code == 200
    report_data = report_res.json()
    assert "future_risk_scenario" in report_data
    assert "ai_recommended_amount" in report_data["ai_risk_assessment"]
    assert report_data["officer_final_decision"]["decision"] in ["Approve", "Approved"]
    assert report_data["officer_final_decision"]["officer_approved_amount"] == 4800.0
    print(f"[PASS] Consolidated Report OK: Dossier ID {report_data['report_metadata']['dossier_id']}")
    print(f"       AI Recommended: ₹{report_data['ai_risk_assessment']['ai_recommended_amount']:,} | Officer Approved: ₹{report_data['officer_final_decision']['officer_approved_amount']:,}")

    # 15. Global Model Insights
    insights_res = client.get("/ml/model-insights")
    assert insights_res.status_code == 200
    ins_data = insights_res.json()
    print(f"[PASS] Global Model Insights OK: XGBoost ROC-AUC {ins_data['metrics']['xgboost']['roc_auc']:.4f}")

    # 16. Officer Profile Update & Password Verification
    prof_update_res = client.put("/auth/profile", json={
        "name": "Alexander Wright",
        "email": "alexander.wright@finexa.ai",
        "branch": "Metropolitan Commercial Lending Unit",
        "department": "Retail Lending & Commercial Underwriting",
        "phone": "+91 98765 43210"
    })
    assert prof_update_res.status_code == 200
    updated_prof = prof_update_res.json()
    assert updated_prof["email"] == "alexander.wright@finexa.ai"
    assert updated_prof["department"] == "Retail Lending & Commercial Underwriting"
    print(f"[PASS] Officer Profile Update OK: {updated_prof['name']} • {updated_prof['department']}")

    # 17. Password Change Verification
    pw_change_res = client.post("/auth/change-password", json={
        "current_password": "wrongpassword",
        "new_password": "newpassword123",
        "confirm_password": "newpassword123"
    })
    assert pw_change_res.status_code == 400
    print("[PASS] Password Change Validation OK: Rejects invalid current password")

    print("\nALL BACKEND & ML TESTS PASSED WITH 100% SUCCESS!")

if __name__ == "__main__":
    test_full_pipeline()
