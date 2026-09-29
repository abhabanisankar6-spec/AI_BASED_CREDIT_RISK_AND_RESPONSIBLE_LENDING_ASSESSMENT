import random
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Officer, Applicant, Application, FinancialInformation, VerificationRecord, Assessment
from ..schemas import ApplicationCreateRequest, FinalDecisionRequest
from .auth import ensure_demo_officers

router = APIRouter(prefix="/applications", tags=["Applications"])

def generate_application_id() -> str:
    """Generates institutional application ID in format FIN-2026-XXXXX."""
    random_digits = random.randint(10000, 99999)
    return f"FIN-2026-{random_digits}"

DEMO_PROFILES = [
    {
        "profile_id": "stable",
        "title": "Rahul Sharma (Stable / Low Risk)",
        "subtitle": "Salaried Professional • CIBIL 795 • Low Debt Obligation",
        "account_number": "ACC-78901234",
        "ifsc_code": "SBIN0001234",
        "bank_name": "State Bank of India",
        "branch_name": "Bandra Kurla Complex Branch, Mumbai",
        "customer": {
            "account_number": "ACC-78901234",
            "ifsc_code": "SBIN0001234",
            "bank_name": "State Bank of India",
            "branch_name": "Bandra Kurla Complex Branch, Mumbai",
            "full_name": "Rahul Sharma",
            "age": 38,
            "gender": "Male",
            "marital_status": "Single",
            "cibil_score": 795
        },
        "applicant": {
            "full_name": "Rahul Sharma",
            "age": 38,
            "gender": "Male",
            "marital_status": "Single",
            "cibil_score": 795,
            "employment_status": "Employed (Permanent)",
            "occupation": "Senior Systems Architect",
            "years_employed": ">=7",
            "phone": "+91 98230 45671",
            "housing": "own",
            "dependents": 1,
            "personal_status": "male single"
        },
        "financial_info": {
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
            "job": "high qualif/self emp/mgmt",
            "num_dependents": 1,
            "own_telephone": "yes",
            "foreign_worker": "no"
        }
    },
    {
        "profile_id": "higher_risk",
        "title": "Vikram Mehta (Higher Risk Profile)",
        "subtitle": "Short Employment • CIBIL 580 • Overdrawn Checking • Past Delays",
        "account_number": "ACC-45678901",
        "ifsc_code": "HDFC0004567",
        "bank_name": "HDFC Bank",
        "branch_name": "Connaught Place Branch, New Delhi",
        "customer": {
            "account_number": "ACC-45678901",
            "ifsc_code": "HDFC0004567",
            "bank_name": "HDFC Bank",
            "branch_name": "Connaught Place Branch, New Delhi",
            "full_name": "Vikram Mehta",
            "age": 23,
            "gender": "Male",
            "marital_status": "Divorced",
            "cibil_score": 580
        },
        "applicant": {
            "full_name": "Vikram Mehta",
            "age": 23,
            "gender": "Male",
            "marital_status": "Divorced",
            "cibil_score": 580,
            "employment_status": "Contract / Freelance",
            "occupation": "Digital Marketing Specialist",
            "years_employed": "<1",
            "phone": "+91 97112 88490",
            "housing": "rent",
            "dependents": 1,
            "personal_status": "male div/sep"
        },
        "financial_info": {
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
            "job": "unskilled resident",
            "num_dependents": 1,
            "own_telephone": "none",
            "foreign_worker": "yes"
        }
    },
    {
        "profile_id": "unusual_profile",
        "title": "Priya Sen (Moderate / Borderline Profile)",
        "subtitle": "Large Capital Request • CIBIL 685 • Substantial Asset Buffer",
        "account_number": "ACC-12345678",
        "ifsc_code": "ICIC0008901",
        "bank_name": "ICICI Bank",
        "branch_name": "Park Street Branch, Kolkata",
        "customer": {
            "account_number": "ACC-12345678",
            "ifsc_code": "ICIC0008901",
            "bank_name": "ICICI Bank",
            "branch_name": "Park Street Branch, Kolkata",
            "full_name": "Priya Sen",
            "age": 41,
            "gender": "Female",
            "marital_status": "Divorced",
            "cibil_score": 685
        },
        "applicant": {
            "full_name": "Priya Sen",
            "age": 41,
            "gender": "Female",
            "marital_status": "Divorced",
            "cibil_score": 685,
            "employment_status": "Senior Business Consultant",
            "occupation": "Private Sector Advisor",
            "years_employed": "4<=X<7",
            "phone": "+91 94331 09283",
            "housing": "own",
            "dependents": 2,
            "personal_status": "female div/dep/mar"
        },
        "financial_info": {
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
        }
    }
]

@router.get("/demo/profiles")
def get_demo_profiles():
    """Returns curated demo applicant profiles for live hackathon demonstration."""
    return DEMO_PROFILES

@router.post("")
def create_application(payload: ApplicationCreateRequest, db: Session = Depends(get_db)):
    officer = ensure_demo_officers(db)
    cibil = getattr(payload.applicant, "cibil_score", None) or getattr(payload.financial_info, "cibil_score", None) or 750

    # 1. Create Applicant
    applicant = Applicant(
        full_name=payload.applicant.full_name,
        age=payload.applicant.age,
        cibil_score=cibil,
        gender=getattr(payload.applicant, "gender", "Male") or "Male",
        marital_status=getattr(payload.applicant, "marital_status", "Single") or "Single",
        employment_status=payload.applicant.employment_status,
        occupation=payload.applicant.occupation,
        years_employed=payload.applicant.years_employed,
        phone=payload.applicant.phone,
        housing=payload.applicant.housing,
        dependents=payload.applicant.dependents,
        personal_status=payload.applicant.personal_status
    )
    db.add(applicant)
    db.commit()
    db.refresh(applicant)

    # 2. Create Application with institutional ID
    app_id = generate_application_id()
    while db.query(Application).filter(Application.application_id == app_id).first():
        app_id = generate_application_id()

    application = Application(
        application_id=app_id,
        account_number=payload.account_number,
        ifsc_code=payload.ifsc_code,
        applicant_id=applicant.id,
        officer_id=officer.id,
        status="Information Saved"
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    # 3. Create Financial Information record
    fin_payload = payload.financial_info
    financial_info = FinancialInformation(
        application_id=application.id,
        cibil_score=cibil,
        monthly_income=fin_payload.monthly_income,
        monthly_expenses=fin_payload.monthly_expenses,
        existing_debts=fin_payload.existing_debts,
        requested_amount=fin_payload.requested_amount,
        loan_duration=fin_payload.loan_duration,
        purpose=fin_payload.purpose,
        checking_status=fin_payload.checking_status,
        savings_status=fin_payload.savings_status,
        credit_history=fin_payload.credit_history,
        installment_commitment=fin_payload.installment_commitment,
        residence_since=fin_payload.residence_since,
        property_magnitude=fin_payload.property_magnitude,
        other_parties=fin_payload.other_parties,
        existing_credits=fin_payload.existing_credits,
        job=fin_payload.job,
        num_dependents=fin_payload.num_dependents,
        own_telephone=fin_payload.own_telephone,
        foreign_worker=fin_payload.foreign_worker
    )
    db.add(financial_info)
    db.commit()
    db.refresh(financial_info)

    return {
        "id": application.id,
        "application_id": application.application_id,
        "account_number": application.account_number,
        "ifsc_code": application.ifsc_code,
        "status": application.status,
        "applicant_id": applicant.id,
        "created_at": application.created_at
    }

@router.get("")
def list_applications(
    search: str = Query(None, description="Search by application_id or applicant name"),
    status: str = Query(None, description="Filter by status"),
    db: Session = Depends(get_db)
):
    query = db.query(Application).join(Applicant).order_by(
        Application.updated_at.desc(),
        Application.created_at.desc(),
        Application.id.desc()
    )

    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            (Application.application_id.ilike(s)) |
            (Applicant.full_name.ilike(s)) |
            (Application.account_number.ilike(s)) |
            (Application.ifsc_code.ilike(s))
        )

    if status:
        query = query.filter(Application.status == status)

    applications = query.all()
    results = []

    for app in applications:
        latest_assessment = db.query(Assessment).filter(Assessment.application_id == app.id).order_by(Assessment.created_at.desc()).first()
        fin_info = app.financial_info

        results.append({
            "id": app.id,
            "application_id": app.application_id,
            "account_number": app.account_number,
            "ifsc_code": app.ifsc_code,
            "applicant_name": app.applicant.full_name,
            "age": app.applicant.age,
            "occupation": app.applicant.occupation,
            "cibil_score": app.applicant.cibil_score or (fin_info.cibil_score if fin_info else 750),
            "requested_amount": fin_info.requested_amount if fin_info else 0.0,
            "loan_duration": fin_info.loan_duration if fin_info else 0,
            "status": app.status,
            "risk_score": latest_assessment.risk_score if latest_assessment else None,
            "risk_category": latest_assessment.risk_category if latest_assessment else None,
            "officer_decision": latest_assessment.officer_decision if latest_assessment else "Pending",
            "created_at": app.created_at,
            "updated_at": app.updated_at or app.created_at
        })

    return results

@router.get("/{id}")
def get_application_detail(id: int, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    applicant = app.applicant
    financial_info = app.financial_info
    verifications = app.verification_records
    latest_assessment = db.query(Assessment).filter(Assessment.application_id == id).order_by(Assessment.created_at.desc()).first()

    return {
        "id": app.id,
        "application_id": app.application_id,
        "account_number": app.account_number,
        "ifsc_code": app.ifsc_code,
        "status": app.status,
        "created_at": app.created_at,
        "updated_at": app.updated_at,
        "applicant": {
            "id": applicant.id,
            "full_name": applicant.full_name,
            "age": applicant.age,
            "cibil_score": applicant.cibil_score or 750,
            "gender": getattr(applicant, "gender", "Male") or "Male",
            "marital_status": getattr(applicant, "marital_status", "Single") or "Single",
            "employment_status": applicant.employment_status,
            "occupation": applicant.occupation,
            "years_employed": applicant.years_employed,
            "phone": applicant.phone,
            "housing": applicant.housing,
            "dependents": applicant.dependents,
            "personal_status": applicant.personal_status
        },
        "financial_info": {
            "id": financial_info.id if financial_info else None,
            "cibil_score": financial_info.cibil_score if financial_info else 750,
            "monthly_income": financial_info.monthly_income if financial_info else 0.0,
            "monthly_expenses": financial_info.monthly_expenses if financial_info else 0.0,
            "existing_debts": financial_info.existing_debts if financial_info else 0.0,
            "requested_amount": financial_info.requested_amount if financial_info else 0.0,
            "loan_duration": financial_info.loan_duration if financial_info else 0,
            "purpose": financial_info.purpose if financial_info else "personal",
            "checking_status": financial_info.checking_status if financial_info else ">=200",
            "savings_status": financial_info.savings_status if financial_info else ">=1000",
            "credit_history": financial_info.credit_history if financial_info else "all paid",
            "installment_commitment": financial_info.installment_commitment if financial_info else 2,
            "residence_since": financial_info.residence_since if financial_info else 2,
            "property_magnitude": financial_info.property_magnitude if financial_info else "real estate",
            "other_parties": financial_info.other_parties if financial_info else "none",
            "existing_credits": financial_info.existing_credits if financial_info else 1,
            "job": financial_info.job if financial_info else "skilled employee / official",
            "num_dependents": financial_info.num_dependents if financial_info else 1,
            "own_telephone": financial_info.own_telephone if financial_info else "yes",
            "foreign_worker": financial_info.foreign_worker if financial_info else "no"
        } if financial_info else None,
        "verification_records": [
            {
                "id": v.id,
                "document_type": v.document_type,
                "document_name": v.document_name,
                "declared_income": v.declared_income,
                "extracted_income": v.extracted_income,
                "declared_amount": v.declared_amount,
                "extracted_amount": v.extracted_amount,
                "declared_expenses": v.declared_expenses,
                "extracted_expenses": v.extracted_expenses,
                "discrepancy_score": v.discrepancy_score,
                "consistency_status": v.consistency_status,
                "notes": v.notes,
                "created_at": v.created_at
            }
            for v in verifications
        ],
        "assessment": {
            "id": latest_assessment.id,
            "risk_score": latest_assessment.risk_score,
            "risk_probability": latest_assessment.risk_probability,
            "risk_category": latest_assessment.risk_category,
            "rf_risk_score": latest_assessment.rf_risk_score,
            "anomaly_score": latest_assessment.anomaly_score,
            "anomaly_status": latest_assessment.anomaly_status,
            "shap_summary_json": latest_assessment.shap_summary_json,
            "fairness_summary_json": latest_assessment.fairness_summary_json,
            "calibration_brier_score": latest_assessment.calibration_brier_score,
            "ai_recommended_amount": latest_assessment.ai_recommended_amount,
            "ai_recommendation_rationale": latest_assessment.ai_recommendation_rationale,
            "future_risk_overview_json": latest_assessment.future_risk_overview_json,
            "officer_decision": latest_assessment.officer_decision,
            "officer_approved_amount": latest_assessment.officer_approved_amount,
            "officer_notes": latest_assessment.officer_notes,
            "interest_rate_offered": latest_assessment.interest_rate_offered,
            "collateral_requirement": latest_assessment.collateral_requirement,
            "created_at": latest_assessment.created_at
        } if latest_assessment else None
    }

@router.put("/{id}")
@router.post("/{id}")
def update_application(id: int, payload: ApplicationCreateRequest, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    if payload.account_number:
        app.account_number = payload.account_number
    if payload.ifsc_code:
        app.ifsc_code = payload.ifsc_code
    app.updated_at = datetime.now()

    # Update Applicant
    cibil = getattr(payload.applicant, "cibil_score", None) or getattr(payload.financial_info, "cibil_score", None) or 750
    applicant = app.applicant
    if applicant:
        applicant.full_name = payload.applicant.full_name
        applicant.age = payload.applicant.age
        applicant.cibil_score = cibil
        applicant.gender = getattr(payload.applicant, "gender", "Male") or "Male"
        applicant.marital_status = getattr(payload.applicant, "marital_status", "Single") or "Single"
        applicant.employment_status = payload.applicant.employment_status
        applicant.occupation = payload.applicant.occupation
        applicant.years_employed = payload.applicant.years_employed
        applicant.phone = payload.applicant.phone
        applicant.housing = payload.applicant.housing
        applicant.dependents = payload.applicant.dependents
        applicant.personal_status = payload.applicant.personal_status

    # Update Financial Information
    fin_payload = payload.financial_info
    financial_info = app.financial_info
    if financial_info:
        financial_info.cibil_score = cibil
        financial_info.monthly_income = fin_payload.monthly_income
        financial_info.monthly_expenses = fin_payload.monthly_expenses
        financial_info.existing_debts = fin_payload.existing_debts
        financial_info.requested_amount = fin_payload.requested_amount
        financial_info.loan_duration = fin_payload.loan_duration
        financial_info.purpose = fin_payload.purpose
        financial_info.checking_status = fin_payload.checking_status
        financial_info.savings_status = fin_payload.savings_status
        financial_info.credit_history = fin_payload.credit_history
        financial_info.installment_commitment = fin_payload.installment_commitment
        financial_info.residence_since = fin_payload.residence_since
        financial_info.property_magnitude = fin_payload.property_magnitude
        financial_info.other_parties = fin_payload.other_parties
        financial_info.existing_credits = fin_payload.existing_credits
        financial_info.job = fin_payload.job
        financial_info.num_dependents = fin_payload.num_dependents
        financial_info.own_telephone = fin_payload.own_telephone
        financial_info.foreign_worker = fin_payload.foreign_worker

    db.commit()
    db.refresh(app)

    return {
        "id": app.id,
        "application_id": app.application_id,
        "account_number": app.account_number,
        "ifsc_code": app.ifsc_code,
        "status": app.status,
        "applicant_id": applicant.id if applicant else None,
        "updated_at": app.updated_at
    }

@router.post("/{id}/decision")
def save_officer_decision(id: int, payload: FinalDecisionRequest, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    assessment = db.query(Assessment).filter(Assessment.application_id == id).order_by(Assessment.created_at.desc()).first()
    if not assessment:
        raise HTTPException(status_code=400, detail="Cannot record decision on unassessed application.")

    app.status = f"Decision: {payload.decision}"
    app.updated_at = datetime.utcnow()

    assessment.officer_decision = payload.decision
    assessment.officer_approved_amount = payload.officer_approved_amount or (app.financial_info.requested_amount if app.financial_info else 0.0)
    assessment.officer_notes = payload.officer_notes or payload.officer_remarks or ""
    assessment.interest_rate_offered = payload.interest_rate_offered or 10.5
    assessment.collateral_requirement = payload.collateral_requirement or "Standard Lien"

    db.commit()

    return {
        "application_id": app.application_id,
        "status": app.status,
        "decision": payload.decision,
        "officer_decision": payload.decision,
        "approved_amount": assessment.officer_approved_amount,
        "officer_approved_amount": assessment.officer_approved_amount,
        "interest_rate": assessment.interest_rate_offered,
        "interest_rate_offered": assessment.interest_rate_offered
    }
