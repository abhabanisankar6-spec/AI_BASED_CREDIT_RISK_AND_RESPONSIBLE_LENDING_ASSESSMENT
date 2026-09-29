from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from .database import Base

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    account_number = Column(String(50), unique=True, index=True, nullable=False)
    ifsc_code = Column(String(20), index=True, nullable=False)
    bank_name = Column(String(100), default="State Bank of India")
    branch_name = Column(String(100), default="Main Lending Branch")
    
    # Demographics
    full_name = Column(String(120), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(30), default="Male")
    marital_status = Column(String(30), default="Single")
    employment_status = Column(String(50), default="Salaried Permanent")
    occupation = Column(String(100), default="Salaried Professional")
    years_employed = Column(String(50), default="4<=X<7")
    phone = Column(String(30), default="+91 98765 43210")
    housing = Column(String(30), default="own")
    dependents = Column(Integer, default=1)
    
    # Core Credit & Financial Profile
    cibil_score = Column(Integer, default=750, nullable=False) # 300 - 900
    monthly_income = Column(Float, nullable=False)
    monthly_expenses = Column(Float, default=0.0)
    existing_debts = Column(Float, default=0.0)
    checking_status = Column(String(50), default=">=200")
    savings_status = Column(String(50), default=">=1000")
    credit_history = Column(String(50), default="all paid")
    installment_commitment = Column(Integer, default=2)
    existing_credits = Column(Integer, default=1)
    
    # Legacy / Optional compatibility fields
    personal_status = Column(String(50), default="male single")
    residence_since = Column(Integer, default=3)
    property_magnitude = Column(String(50), default="real estate")
    other_parties = Column(String(50), default="none")
    job = Column(String(50), default="skilled employee / official")
    num_dependents = Column(Integer, default=1)
    own_telephone = Column(String(20), default="yes")
    foreign_worker = Column(String(20), default="no")
    
    created_at = Column(DateTime, default=datetime.utcnow)


class Officer(Base):
    __tablename__ = "officers"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="Credit Assessment Officer")
    department = Column(String(100), default="Retail Lending and Underwriting")
    branch = Column(String(100), default="Metropolitan Lending Unit")
    phone = Column(String(30), default="+91 98765 43210")
    created_at = Column(DateTime, default=datetime.utcnow)

    applications = relationship("Application", back_populates="officer")
    assessments = relationship("Assessment", back_populates="officer")


class Applicant(Base):
    __tablename__ = "applicants"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    age = Column(Integer, nullable=False)
    cibil_score = Column(Integer, default=750) # 300 - 900
    employment_status = Column(String(50), default="Salaried Permanent")
    occupation = Column(String(100), default="Professional / Salaried")
    years_employed = Column(String(50), default="1<=X<4")
    phone = Column(String(30), default="+91 98765 43210")
    housing = Column(String(30), default="own")
    dependents = Column(Integer, default=1)
    gender = Column(String(30), default="Male")
    marital_status = Column(String(30), default="Single")
    personal_status = Column(String(50), default="male single")
    created_at = Column(DateTime, default=datetime.utcnow)

    applications = relationship("Application", back_populates="applicant")


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(String(50), unique=True, index=True, nullable=False)
    account_number = Column(String(50), nullable=True)
    ifsc_code = Column(String(20), nullable=True)
    applicant_id = Column(Integer, ForeignKey("applicants.id"), nullable=False)
    officer_id = Column(Integer, ForeignKey("officers.id"), nullable=False)
    status = Column(String(40), default="In Progress") # In Progress, Verified, Assessed, Approved, Rejected, Referred, Withdrawal
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    applicant = relationship("Applicant", back_populates="applications")
    officer = relationship("Officer", back_populates="applications")
    financial_info = relationship("FinancialInformation", back_populates="application", uselist=False)
    verification_records = relationship("VerificationRecord", back_populates="application")
    assessments = relationship("Assessment", back_populates="application")


class FinancialInformation(Base):
    __tablename__ = "financial_information"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), unique=True, nullable=False)

    # Core figures & CIBIL
    cibil_score = Column(Integer, default=750, nullable=False)
    monthly_income = Column(Float, nullable=False)
    monthly_expenses = Column(Float, default=0.0)
    existing_debts = Column(Float, default=0.0)
    requested_amount = Column(Float, nullable=False)
    loan_duration = Column(Integer, nullable=False)
    purpose = Column(String(50), default="personal")

    # Banking features
    checking_status = Column(String(50), default=">=200")
    savings_status = Column(String(50), default=">=1000")
    credit_history = Column(String(50), default="all paid")
    installment_commitment = Column(Integer, default=2)
    existing_credits = Column(Integer, default=1)
    
    # Optional / Compatibility
    residence_since = Column(Integer, default=2)
    property_magnitude = Column(String(50), default="real estate")
    other_parties = Column(String(50), default="none")
    job = Column(String(50), default="skilled employee / official")
    num_dependents = Column(Integer, default=1)
    own_telephone = Column(String(20), default="yes")
    foreign_worker = Column(String(20), default="no")

    created_at = Column(DateTime, default=datetime.utcnow)
    application = relationship("Application", back_populates="financial_info")


class VerificationRecord(Base):
    __tablename__ = "verification_records"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=False)
    document_type = Column(String(50), default="Salary Slip / Bank Statement")
    document_name = Column(String(120), default="demo_document.pdf")
    
    declared_income = Column(Float, default=0.0)
    extracted_income = Column(Float, default=0.0)
    declared_amount = Column(Float, default=0.0)
    extracted_amount = Column(Float, default=0.0)
    declared_expenses = Column(Float, default=0.0)
    extracted_expenses = Column(Float, default=0.0)
    
    discrepancy_score = Column(Float, default=0.0)
    consistency_status = Column(String(50), default="Information Consistent")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="verification_records")


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=False)
    officer_id = Column(Integer, ForeignKey("officers.id"), nullable=False)

    # ML results
    risk_score = Column(Integer, nullable=False)
    risk_probability = Column(Float, nullable=False)
    risk_category = Column(String(50), nullable=False)
    rf_risk_score = Column(Integer, default=0)

    # Anomaly
    anomaly_score = Column(Integer, default=0)
    anomaly_status = Column(String(80), default="Normal Profile")

    # JSON blobs for explainability, fairness, calibration, and scenario histories
    shap_summary_json = Column(Text, default="{}")
    fairness_summary_json = Column(Text, default="{}")
    calibration_brier_score = Column(Float, default=0.0)
    scenario_history_json = Column(Text, default="[]")
    future_risk_overview_json = Column(Text, default="{}")

    # AI Recommendation (Advisory Decision Support)
    ai_recommended_amount = Column(Float, default=0.0)
    ai_recommendation_rationale = Column(Text, default="")

    # Final Human Officer Decision
    officer_decision = Column(String(50), default="Pending") # Approve, Reject, Withdrawal / Approved, Rejected, Further Review
    officer_approved_amount = Column(Float, default=0.0)
    officer_notes = Column(Text, default="")
    interest_rate_offered = Column(Float, default=11.5)
    collateral_requirement = Column(String(120), default="Standard")

    created_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="assessments")
    officer = relationship("Officer", back_populates="assessments")
