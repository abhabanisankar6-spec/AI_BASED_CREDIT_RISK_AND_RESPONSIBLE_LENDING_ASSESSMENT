from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Officer
from ..schemas import OfficerLogin, OfficerResponse, OfficerUpdate, PasswordChangeRequest
import hashlib

router = APIRouter(prefix="/auth", tags=["Authentication"])

def hash_pw(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def ensure_demo_officers(db: Session):
    officer = db.query(Officer).filter(Officer.employee_id == "EMP-2026").first()
    if not officer:
        # Check if old officer exists and update, or create new
        old_officer = db.query(Officer).filter(Officer.employee_id == "EMP-8821").first()
        if old_officer:
            old_officer.employee_id = "EMP-2026"
            old_officer.hashed_password = hash_pw("emp@2026")
            db.commit()
            db.refresh(old_officer)
            return old_officer
            
        demo_officer = Officer(
            employee_id="EMP-2026",
            name="Alexander Wright",
            email="officer@finexa.ai",
            hashed_password=hash_pw("emp@2026"),
            role="Senior Credit Risk Assessment Officer",
            department="Retail Lending & Commercial Underwriting",
            branch="Metropolitan Commercial Lending Unit",
            phone="+91 98765 43210"
        )
        db.add(demo_officer)
        db.commit()
        db.refresh(demo_officer)
        return demo_officer
    return officer

@router.post("/login", response_model=OfficerResponse)
def login(creds: OfficerLogin, db: Session = Depends(get_db)):
    ensure_demo_officers(db)
    
    # Allow login exclusively by Employee ID
    officer = db.query(Officer).filter(
        Officer.employee_id == creds.employee_id
    ).first()

    if not officer or officer.hashed_password != hash_pw(creds.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Employee ID or Password."
        )

    return officer

@router.get("/me", response_model=OfficerResponse)
def get_current_officer(db: Session = Depends(get_db)):
    officer = ensure_demo_officers(db)
    return officer

@router.put("/profile", response_model=OfficerResponse)
def update_officer_profile(payload: OfficerUpdate, db: Session = Depends(get_db)):
    officer = ensure_demo_officers(db)
    
    if payload.name is not None and payload.name.strip():
        officer.name = payload.name.strip()
    if payload.email is not None and payload.email.strip():
        if "@" not in payload.email or "." not in payload.email:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please enter a valid email address.")
        officer.email = payload.email.strip()
    if payload.branch is not None and payload.branch.strip():
        officer.branch = payload.branch.strip()
    if payload.department is not None and payload.department.strip():
        officer.department = payload.department.strip()
    if payload.phone is not None and payload.phone.strip():
        officer.phone = payload.phone.strip()

    db.commit()
    db.refresh(officer)
    return officer

@router.post("/change-password")
def change_officer_password(payload: PasswordChangeRequest, db: Session = Depends(get_db)):
    officer = ensure_demo_officers(db)
    
    if officer.hashed_password != hash_pw(payload.current_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password entered is incorrect."
        )
    
    if len(payload.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long."
        )
    
    if payload.new_password != payload.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password and confirmation password do not match."
        )
    
    officer.hashed_password = hash_pw(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully."}
