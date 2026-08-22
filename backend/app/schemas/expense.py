from datetime import date, datetime
from typing import Optional, Dict
from pydantic import BaseModel, ConfigDict


class ExpenseBase(BaseModel):
    category: str  # transport, accommodation, food, activities, shopping, other
    description: Optional[str] = None
    amount: float
    expense_date: Optional[date] = None


class ExpenseCreate(ExpenseBase):
    trip_id: str


class ExpenseUpdate(BaseModel):
    category: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    expense_date: Optional[date] = None


class ExpenseResponse(ExpenseBase):
    id: str
    trip_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BudgetSummaryResponse(BaseModel):
    total: float
    transport: float
    accommodation: float
    food: float
    activities: float
    shopping: float
    other: float
    average_per_day: float
    days: int
    category_percentages: Dict[str, float] = {}
