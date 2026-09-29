import os
import sys
import json
import random
import pandas as pd
from datetime import datetime, timedelta

# Support running both from project root and from backend directory
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from backend.database import SessionLocal, Base, engine
    from backend.models import Officer, Applicant, Application, FinancialInformation, VerificationRecord, Assessment, Customer
    from backend.routes.auth import hash_pw
    from backend.ml import predict_credit_risk, explain_prediction, detect_anomalies, get_fairness_analysis
except ImportError:
    from database import SessionLocal, Base, engine
    from models import Officer, Applicant, Application, FinancialInformation, VerificationRecord, Assessment, Customer
    from routes.auth import hash_pw
    from ml import predict_credit_risk, explain_prediction, detect_anomalies, get_fairness_analysis

def seed_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    print("Clearing and reseeding Finexa AI database with unified 10,000 Bank Customer Dataset & CIBIL scores...")
    
    # 1. Ensure Officers
    officer = db.query(Officer).filter(Officer.employee_id == "EMP-2026").first()
    if not officer:
        officer = Officer(
            employee_id="EMP-2026",
            name="Alexander Wright",
            email="officer@finexa.ai",
            hashed_password=hash_pw("emp@2026"),
            role="Senior Credit Risk Assessment Officer",
            branch="Metropolitan Commercial Lending Unit"
        )
        db.add(officer)
        db.commit()
        db.refresh(officer)

    # 2. Seed Customer Database directly from customer_loans.csv
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    customer_csv = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "customer_loans.csv")
    if not os.path.exists(customer_csv):
        customer_csv = os.path.join(base_dir, "data", "customer_loans.csv")
    if not os.path.exists(customer_csv):
        try:
            from backend.data.generate_customer_dataset import generate_customer_loan_dataset
        except ImportError:
            from data.generate_customer_dataset import generate_customer_loan_dataset
        customer_csv = generate_customer_loan_dataset(10000)

    df_customers = pd.read_csv(customer_csv)
    print(f"Loading {len(df_customers):,} customer profiles from {customer_csv} into SQLite database...")

    customers_to_add = []
    for _, row in df_customers.iterrows():
        gender_str = str(row.get("gender", "Male"))
        marital_str = str(row.get("marital_status", "Single"))
        if gender_str == "Female":
            p_stat = "female div/dep/mar" if marital_str in ["Divorced", "Married"] else "female single"
        else:
            p_stat = "male single" if marital_str == "Single" else "male mar/wid" if marital_str == "Married" else "male div/sep"

        c = Customer(
            account_number=str(row["account_number"]),
            ifsc_code=str(row["ifsc_code"]),
            bank_name=str(row["bank_name"]),
            branch_name=str(row["branch_name"]),
            full_name=str(row["full_name"]),
            age=int(row["age"]),
            gender=gender_str,
            marital_status=marital_str,
            employment_status=str(row["employment_status"]),
            occupation=str(row["occupation"]),
            years_employed=str(row["years_employed"]),
            phone=str(row["phone"]),
            housing=str(row["housing"]),
            dependents=int(row["dependents"]),
            personal_status=p_stat,
            cibil_score=int(row["cibil_score"]),
            monthly_income=float(row["monthly_income"]),
            monthly_expenses=float(row["monthly_expenses"]),
            existing_debts=float(row["existing_debts"]),
            checking_status=str(row["checking_status"]),
            savings_status=str(row["savings_status"]),
            credit_history=str(row["credit_history"]),
            installment_commitment=int(row["installment_commitment"]),
            residence_since=3,
            property_magnitude="real estate" if row["housing"] == "own" else "no known property",
            other_parties="none",
            existing_credits=int(row["existing_credits"]),
            job="skilled employee / official" if "Salaried" in str(row["employment_status"]) else "high qualif/self emp/mgmt",
            num_dependents=int(row["dependents"]),
            own_telephone="yes",
            foreign_worker="no"
        )
        customers_to_add.append(c)

    db.bulk_save_objects(customers_to_add)
    db.commit()
    print(f"✓ Successfully populated {len(customers_to_add):,} Core Banking Customer profiles for instant auto-filling!")

    # 3. Seed Fast-Track Assessment Records (Demo Portfolio)
    demo_profiles = df_customers.head(4)
    sample_records = [
        {
            "name": "Rahul Sharma",
            "age": 38,
            "cibil_score": 795,
            "employment_status": "Senior Systems Architect",
            "occupation": "Senior Systems Architect",
            "years_employed": ">=7",
            "phone": "+91 98230 45671",
            "housing": "own",
            "dependents": 1,
            "personal_status": "male single",
            "fin": {
                "cibil_score": 795,
                "monthly_income": 95000.0,
                "monthly_expenses": 32000.0,
                "existing_debts": 8500.0,
                "requested_amount": 450000.0,
                "loan_duration": 24,
                "purpose": "auto",
                "checking_status": ">=200",
                "savings_status": ">=1000",
                "credit_history": "all paid",
                "installment_commitment": 2,
                "residence_since": 4,
                "property_magnitude": "real estate",
                "other_parties": "none",
                "existing_credits": 1,
                "job": "skilled employee / official",
                "num_dependents": 1,
                "own_telephone": "yes",
                "foreign_worker": "no"
            },
            "verify": {
                "doc_type": "Salary Slip & Form 16",
                "doc_name": "Salary_Slip_Jan2026.pdf",
                "extracted_inc": 95000.0,
                "extracted_amt": 450000.0,
                "status": "Information Consistent",
                "disc_score": 0.0,
                "notes": "Employer credentials and monthly tax deductions verified with zero discrepancy."
            },
            "decision": "Approved",
            "rate": 9.75,
            "collateral": "Vehicle Hypothecation",
            "notes": "Excellent CIBIL 795 prime score, stable employer, clean repayment track record, and low DTI ratio.",
            "days_ago": 2
        },
        {
            "name": "Vikram Mehta",
            "age": 23,
            "cibil_score": 580,
            "employment_status": "Digital Marketing Specialist",
            "occupation": "Digital Marketing Specialist",
            "years_employed": "<1",
            "phone": "+91 97112 88490",
            "housing": "rent",
            "dependents": 1,
            "personal_status": "male div/sep",
            "fin": {
                "cibil_score": 580,
                "monthly_income": 35000.0,
                "monthly_expenses": 28000.0,
                "existing_debts": 14000.0,
                "requested_amount": 600000.0,
                "loan_duration": 48,
                "purpose": "business",
                "checking_status": "<0",
                "savings_status": "<100",
                "credit_history": "delayed previously",
                "installment_commitment": 4,
                "residence_since": 1,
                "property_magnitude": "no known property",
                "other_parties": "none",
                "existing_credits": 3,
                "job": "skilled employee / official",
                "num_dependents": 1,
                "own_telephone": "yes",
                "foreign_worker": "no"
            },
            "verify": {
                "doc_type": "ITR Acknowledgement Form",
                "doc_name": "ITR_FY2025.pdf",
                "extracted_inc": 28000.0,
                "extracted_amt": 600000.0,
                "status": "Potential Inconsistency Detected",
                "disc_score": 20.0,
                "notes": "Significant 20% variance observed between declared earnings and ITR net taxable income."
            },
            "decision": "Further Review",
            "rate": 14.50,
            "collateral": "Creditworthy Co-Guarantor Required",
            "notes": "Subprime CIBIL 580 score, overdrawn checking account, and high debt burden. Referred for co-signer attachment.",
            "days_ago": 4
        },
        {
            "name": "Priya Sen",
            "age": 41,
            "cibil_score": 685,
            "employment_status": "Senior Business Consultant",
            "occupation": "Private Sector Advisor",
            "years_employed": "4<=X<7",
            "phone": "+91 94331 09283",
            "housing": "own",
            "dependents": 2,
            "personal_status": "female div/dep/mar",
            "fin": {
                "cibil_score": 685,
                "monthly_income": 125000.0,
                "monthly_expenses": 40000.0,
                "existing_debts": 25000.0,
                "requested_amount": 1200000.0,
                "loan_duration": 48,
                "purpose": "business",
                "checking_status": "0<=X<200",
                "savings_status": "500<=X<1000",
                "credit_history": "existing paid",
                "installment_commitment": 3,
                "residence_since": 4,
                "property_magnitude": "real estate",
                "other_parties": "none",
                "existing_credits": 2,
                "job": "high qualif/self emp/mgmt",
                "num_dependents": 2,
                "own_telephone": "yes",
                "foreign_worker": "no"
            },
            "verify": {
                "doc_type": "Consultancy Services Contract",
                "doc_name": "Consultancy_Contract_2026.pdf",
                "extracted_inc": 125000.0,
                "extracted_amt": 1200000.0,
                "status": "Information Consistent",
                "disc_score": 0.0,
                "notes": "Retainer agreements verified against primary checking account remittances."
            },
            "decision": "Approved",
            "rate": 11.00,
            "collateral": "Commercial Property Lien",
            "notes": "Moderate CIBIL 685 score with solid net surplus cashflow and substantial real estate asset collateral backing.",
            "days_ago": 6
        }
    ]

    for item in sample_records:
        existing_app = db.query(Applicant).filter(Applicant.full_name == item["name"]).first()
        if existing_app:
            continue

        applicant = Applicant(
            full_name=item["name"],
            age=item["age"],
            cibil_score=item.get("cibil_score", 750),
            employment_status=item["employment_status"],
            occupation=item["occupation"],
            years_employed=item["years_employed"],
            phone=item["phone"],
            housing=item["housing"],
            dependents=item["dependents"],
            personal_status=item["personal_status"]
        )
        db.add(applicant)
        db.commit()
        db.refresh(applicant)

        # Create Application
        created_time = datetime.now() - timedelta(days=item["days_ago"])
        app_id_str = f"FIN-2026-{random.randint(10000, 99999)}"
        application = Application(
            application_id=app_id_str,
            applicant_id=applicant.id,
            officer_id=officer.id,
            status=f"Decision: {item['decision']}",
            created_at=created_time,
            updated_at=created_time
        )
        db.add(application)
        db.commit()
        db.refresh(application)

        # Financial info
        f = item["fin"]
        fin_info = FinancialInformation(
            application_id=application.id,
            cibil_score=f.get("cibil_score", 750),
            monthly_income=f["monthly_income"],
            monthly_expenses=f["monthly_expenses"],
            existing_debts=f["existing_debts"],
            requested_amount=f["requested_amount"],
            loan_duration=f["loan_duration"],
            purpose=f["purpose"],
            checking_status=f["checking_status"],
            savings_status=f["savings_status"],
            credit_history=f["credit_history"],
            installment_commitment=f["installment_commitment"],
            residence_since=f["residence_since"],
            property_magnitude=f["property_magnitude"],
            other_parties=f["other_parties"],
            existing_credits=f["existing_credits"],
            job=f["job"],
            num_dependents=f["num_dependents"],
            own_telephone=f["own_telephone"],
            foreign_worker=f["foreign_worker"],
            created_at=created_time
        )
        db.add(fin_info)
        db.commit()

        # Verification record
        v = item["verify"]
        v_rec = VerificationRecord(
            application_id=application.id,
            document_type=v["doc_type"],
            document_name=v["doc_name"],
            declared_income=f["monthly_income"],
            extracted_income=v["extracted_inc"],
            declared_amount=f["requested_amount"],
            extracted_amount=v["extracted_amt"],
            discrepancy_score=v["disc_score"],
            consistency_status=v["status"],
            notes=v["notes"],
            created_at=created_time
        )
        db.add(v_rec)
        db.commit()

        # Real ML prediction on customer model
        ml_input = {
            "cibil_score": f.get("cibil_score", 750),
            "loan_duration": f["loan_duration"],
            "duration": f["loan_duration"],
            "requested_amount": f["requested_amount"],
            "credit_amount": f["requested_amount"],
            "installment_commitment": f["installment_commitment"],
            "residence_since": f["residence_since"],
            "age": item["age"],
            "existing_credits": f["existing_credits"],
            "num_dependents": f["num_dependents"],
            "monthly_income": f["monthly_income"],
            "monthly_expenses": f["monthly_expenses"],
            "existing_debts": f["existing_debts"],
            "checking_status": f["checking_status"],
            "credit_history": f["credit_history"],
            "purpose": f["purpose"],
            "savings_status": f["savings_status"],
            "employment_status": item["employment_status"],
            "years_employed": item["years_employed"],
            "personal_status": item["personal_status"],
            "other_parties": f["other_parties"],
            "property_magnitude": f["property_magnitude"],
            "housing": item["housing"],
            "job": f["job"],
            "own_telephone": f["own_telephone"],
            "foreign_worker": f["foreign_worker"]
        }

        pred_res = predict_credit_risk(ml_input)
        shap_res = explain_prediction(ml_input)
        anom_res = detect_anomalies(ml_input)

        assessment = Assessment(
            application_id=application.id,
            officer_id=officer.id,
            risk_score=pred_res["risk_score"],
            risk_probability=pred_res.get("risk_probability", 0.1),
            risk_category=pred_res["risk_category"],
            rf_risk_score=pred_res.get("rf_risk_score", pred_res["risk_score"]),
            anomaly_score=anom_res.get("anomaly_score", 20),
            anomaly_status=anom_res.get("anomaly_status", "Standard Application Profile"),
            shap_summary_json=json.dumps(shap_res),
            officer_decision=item["decision"],
            officer_approved_amount=f["requested_amount"] if item["decision"] == "Approved" else f["requested_amount"] * 0.75,
            interest_rate_offered=item["rate"],
            collateral_requirement=item["collateral"],
            officer_notes=item["notes"],
            created_at=created_time
        )
        db.add(assessment)
        db.commit()

    db.close()
    print("✓ Finexa AI Database successfully populated with 10,000 unified customer profiles!")

if __name__ == "__main__":
    seed_database()
