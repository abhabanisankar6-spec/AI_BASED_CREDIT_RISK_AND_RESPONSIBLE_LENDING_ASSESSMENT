from typing import Optional, List, Any, Dict
from pydantic import BaseModel, Field
from datetime import datetime

# Officer schemas
class OfficerLogin(BaseModel):
    employee_id: str
    password: str

class OfficerResponse(BaseModel):
    id: int
    employee_id: str
    name: str
    email: str
    role: str
    department: Optional[str] = "Retail Lending and Underwriting"
    branch: str
    phone: Optional[str] = "+91 98765 43210"

    class Config:
        from_attributes = True

class OfficerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    branch: Optional[str] = None
    department: Optional[str] = None
    phone: Optional[str] = None

class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

# Applicant & Application schemas
class CustomerResponse(BaseModel):
    id: int
    account_number: str
    ifsc_code: str
    bank_name: str
    branch_name: str
    full_name: str
    age: int
    gender: Optional[str] = "Male"
    marital_status: Optional[str] = "Single"
    employment_status: str
    occupation: str
    years_employed: str
    phone: str
    housing: str
    dependents: int
    
    cibil_score: int = 750
    monthly_income: float
    monthly_expenses: float
    existing_debts: float
    checking_status: str
    savings_status: str
    credit_history: str
    installment_commitment: int
    existing_credits: int
    
    # Compatibility
    personal_status: Optional[str] = "male single"
    residence_since: Optional[int] = 2
    property_magnitude: Optional[str] = "real estate"
    other_parties: Optional[str] = "none"
    job: Optional[str] = "skilled employee / official"
    num_dependents: Optional[int] = 1
    own_telephone: Optional[str] = "yes"
    foreign_worker: Optional[str] = "no"

    class Config:
        from_attributes = True

class ApplicantCreate(BaseModel):
    full_name: str
    age: int = Field(..., ge=18, le=99)
    cibil_score: Optional[int] = 750
    gender: Optional[str] = "Male"
    marital_status: Optional[str] = "Single"
    employment_status: str = "Salaried Permanent"
    occupation: str = "Salaried Professional"
    years_employed: str = "1<=X<4"
    phone: str = "+91 98765 43210"
    housing: str = "own"
    dependents: int = 1
    personal_status: Optional[str] = "male single"

class FinancialInfoCreate(BaseModel):
    cibil_score: Optional[int] = 750
    monthly_income: float = Field(..., gt=0)
    monthly_expenses: float = Field(0.0, ge=0)
    existing_debts: float = Field(0.0, ge=0)
    requested_amount: float = Field(..., gt=0)
    loan_duration: int = Field(..., ge=4, le=84)
    purpose: str = "personal"
    checking_status: str = ">=200"
    savings_status: str = ">=1000"
    credit_history: str = "all paid"
    installment_commitment: int = 2
    existing_credits: int = 1
    residence_since: Optional[int] = 2
    property_magnitude: Optional[str] = "real estate"
    other_parties: Optional[str] = "none"
    job: Optional[str] = "skilled employee / official"
    num_dependents: Optional[int] = 1
    own_telephone: Optional[str] = "yes"
    foreign_worker: Optional[str] = "no"

class ApplicationCreateRequest(BaseModel):
    account_number: Optional[str] = None
    ifsc_code: Optional[str] = None
    applicant: ApplicantCreate
    financial_info: FinancialInfoCreate

class VerificationRequest(BaseModel):
    document_type: str = "Salary Slip / Bank Statement"
    document_name: Optional[str] = "income_statement_verified.pdf"
    declared_income: float = 0.0
    extracted_income: float = 0.0
    declared_amount: float = 0.0
    extracted_amount: float = 0.0
    declared_expenses: float = 0.0
    extracted_expenses: float = 0.0
    notes: Optional[str] = ""

class ScenarioRequest(BaseModel):
    cibil_score: Optional[int] = None
    monthly_income: Optional[float] = None
    monthly_expenses: Optional[float] = None
    existing_debts: Optional[float] = None
    requested_amount: Optional[float] = None
    loan_duration: Optional[int] = None
    purpose: Optional[str] = None
    checking_status: Optional[str] = None
    savings_status: Optional[str] = None
    credit_history: Optional[str] = None
    installment_commitment: Optional[int] = None

class FinalDecisionRequest(BaseModel):
    decision: str = Field(..., pattern="^(Approve|Reject|Withdrawal|Approved|Rejected|Application Withdrawn|Further Review)$")
    officer_approved_amount: Optional[float] = None
    officer_remarks: Optional[str] = None
    officer_notes: Optional[str] = ""
    interest_rate_offered: Optional[float] = 10.5
    collateral_requirement: Optional[str] = "Standard Lien"

class ApplicationListItem(BaseModel):
    id: int
    application_id: str
    applicant_name: str
    age: int
    requested_amount: float
    purpose: str
    status: str
    risk_score: Optional[int] = None
    risk_category: Optional[str] = None
    officer_decision: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
