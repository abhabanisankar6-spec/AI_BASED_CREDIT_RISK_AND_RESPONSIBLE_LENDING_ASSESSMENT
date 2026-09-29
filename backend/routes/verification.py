import math
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Application, VerificationRecord, FinancialInformation
from ..schemas import VerificationRequest

router = APIRouter(prefix="/applications", tags=["Verification"])

DEMO_DOCUMENTS = [
    {
        "id": "doc_consistent",
        "name": "Certified_Salary_Slip_Q2_2026.pdf",
        "type": "Salary Slip / Employer Certificate",
        "description": "Standard employer verified salary slip with consistent income",
        "variance_multiplier": 1.0,
        "notes": "Employer seal and tax deduction match declared gross figures."
    },
    {
        "id": "doc_slight_variance",
        "name": "Bank_Statement_6Months_HDFC.pdf",
        "type": "6-Month Bank Statement",
        "description": "Bank account statement with minor net variance (~4%)",
        "variance_multiplier": 0.96,
        "notes": "Net salary credits observed after standard provident fund and tax withholding."
    },
    {
        "id": "doc_inconsistent",
        "name": "Self_Employed_ITR_Form_16.pdf",
        "type": "Income Tax Return (ITR-V)",
        "description": "Declared income exceeds taxable gross income by ~18%",
        "variance_multiplier": 0.82,
        "notes": "Significant variance observed between declared gross revenue and declared net profit."
    }
]

@router.get("/verification/demo-documents")
def list_demo_documents():
    """Provides preset demo documents for testing consistency verification in 1 click."""
    return DEMO_DOCUMENTS

@router.post("/{id}/verification")
def verify_document_consistency(
    id: int,
    payload: VerificationRequest,
    db: Session = Depends(get_db)
):
    app = db.query(Application).filter(Application.id == id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    declared_inc = payload.declared_income
    extracted_inc = payload.extracted_income
    
    # Calculate percentage discrepancy on income
    if declared_inc > 0:
        income_discrepancy = abs(declared_inc - extracted_inc) / declared_inc * 100.0
    else:
        income_discrepancy = 0.0

    # Tolerance threshold: <= 5% is considered consistent (e.g. minor tax withholding / allowances)
    if income_discrepancy <= 5.0:
        status_label = "Information Consistent"
        consistency_grade = "verified"
        summary_msg = f"Declared figures align with verified document extracts within standard {income_discrepancy:.1f}% tolerance."
    elif income_discrepancy <= 15.0:
        status_label = "Potential Inconsistency Detected"
        consistency_grade = "moderate_variance"
        summary_msg = f"Moderate variance of {income_discrepancy:.1f}% detected between declared income and document extraction. Officer clarification recommended."
    else:
        status_label = "Potential Inconsistency Detected"
        consistency_grade = "high_variance"
        summary_msg = f"Noticeable variance of {income_discrepancy:.1f}% detected between declared income and supporting document. Additional documentation recommended."

    # Save verification record
    record = VerificationRecord(
        application_id=app.id,
        document_type=payload.document_type,
        document_name=payload.document_name,
        declared_income=declared_inc,
        extracted_income=extracted_inc,
        declared_amount=payload.declared_amount,
        extracted_amount=payload.extracted_amount,
        declared_expenses=payload.declared_expenses,
        extracted_expenses=payload.extracted_expenses,
        discrepancy_score=round(income_discrepancy, 2),
        consistency_status=status_label,
        notes=payload.notes or summary_msg
    )
    db.add(record)
    app.status = f"Verified: {status_label}"
    app.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(record)

    return {
        "record_id": record.id,
        "application_id": app.application_id,
        "consistency_status": status_label,
        "consistency_grade": consistency_grade,
        "discrepancy_percentage": round(income_discrepancy, 1),
        "declared_income": declared_inc,
        "extracted_income": extracted_inc,
        "declared_amount": payload.declared_amount,
        "extracted_amount": payload.extracted_amount,
        "summary": summary_msg,
        "disclaimer": "Finexa AI verification flags mathematical variance only. The loan officer remains responsible for examining original physical or certified documentation."
    }
