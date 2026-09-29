from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Customer
from ..schemas import CustomerResponse
from typing import List

router = APIRouter(prefix="/customers", tags=["Customers Database"])

@router.get("/search", response_model=CustomerResponse)
def search_customer(
    account_number: str = Query(..., description="Customer Bank Account Number"),
    ifsc_code: str = Query(..., description="Bank Branch IFSC Code"),
    db: Session = Depends(get_db)
):
    """
    Search customer database by Account Number and IFSC Code.
    Used for automatic form pre-filling on the New Assessment page.
    """
    acc_clean = (account_number or "").strip()
    ifsc_clean = (ifsc_code or "").strip().upper()

    if not acc_clean or not ifsc_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account Number and IFSC Code are both required to search the customer database."
        )

    customer = db.query(Customer).filter(
        Customer.account_number == acc_clean,
        Customer.ifsc_code == ifsc_clean
    ).first()

    # Also allow case-insensitive match for convenience
    if not customer:
        customer = db.query(Customer).filter(
            Customer.account_number.ilike(acc_clean),
            Customer.ifsc_code.ilike(ifsc_clean)
        ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer not found for Account Number '{account_number}' and IFSC '{ifsc_code}'. Please verify credentials or enter borrower details manually."
        )

    return customer

@router.get("/samples", response_model=List[CustomerResponse])
def get_sample_customers(db: Session = Depends(get_db)):
    """
    Returns curated sample customers to enable quick 1-click testing in the UI.
    """
    customers = db.query(Customer).order_by(Customer.id.asc()).limit(10).all()
    return customers
