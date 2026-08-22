from datetime import date, datetime
from typing import Optional, Dict
from pydantic import BaseModel, ConfigDict, Field


class ExpenseBase(BaseModel):
    category: str  # transport, accommodation, food, activities, shopping, other
    description: Optional[str] = None
    amount: float = Field(..., ge=0, description="Expense amount must be non-negative")
    expense_date: Optional[date] = None


class ExpenseCreate(ExpenseBase):
    trip_id: str


class ExpenseUpdate(BaseModel):
    category: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = Field(None, ge=0, description="Expense amount must be non-negative")
    expense_date: Optional[date] = None


class ExpenseResponse(ExpenseBase):
    id: str
    trip_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BudgetSummaryResponse(BaseModel):
    total: float
    allocated_budget: float = 0.0
    total_itinerary_cost: float = 0.0
    total_expenses_cost: float = 0.0
    remaining_budget: float = 0.0
    is_over_budget: bool = False
    over_budget_amount: float = 0.0
    budget_usage_percentage: float = 0.0
    transport: float = 0.0
    accommodation: float = 0.0
    food: float = 0.0
    activities: float = 0.0
    shopping: float = 0.0
    other: float = 0.0
    average_per_day: float = 0.0
    days: int = 1
    category_percentages: Dict[str, float] = {}
