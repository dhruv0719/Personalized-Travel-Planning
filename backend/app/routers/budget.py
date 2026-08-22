import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.trip import Trip
from app.db.models.expense import TripExpense
from app.core.security import get_current_user_id, get_optional_user_id
from app.schemas.expense import ExpenseCreate, ExpenseUpdate, ExpenseResponse
from app.core.sanitizer import sanitize_text

router = APIRouter(prefix="/budget", tags=["Trip Expenses & Budget"])


@router.post("/expenses", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED, summary="Add custom expense to a trip")
def add_expense(
    data: ExpenseCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == data.trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    expense = TripExpense(
        trip_id=data.trip_id,
        category=data.category,
        description=sanitize_text(data.description),
        amount=data.amount,
        expense_date=data.expense_date
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.get("/trips/{trip_id}/expenses", response_model=List[ExpenseResponse], summary="List all expenses for a trip")
def list_trip_expenses(
    trip_id: str,
    user_id: Optional[uuid.UUID] = Depends(get_optional_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    
    if not trip.is_public:
        if not user_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required to view expenses for this private trip")
        if trip.user_id != str(user_id):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    return db.query(TripExpense).filter(TripExpense.trip_id == trip_id).order_by(TripExpense.created_at.desc()).all()


@router.delete("/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete an expense")
def delete_expense(
    expense_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    expense = db.query(TripExpense).filter(TripExpense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")
    if expense.trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    db.delete(expense)
    db.commit()
    return None

