from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict
from app.schemas.trip_stop import TripStopResponse
from app.schemas.expense import ExpenseResponse


class TripBase(BaseModel):
    name: str
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    start_date: date
    end_date: date
    status: str = "upcoming"  # draft, upcoming, ongoing, completed
    is_public: bool = False


class TripCreate(TripBase):
    pass


class TripUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: Optional[str] = None
    is_public: Optional[bool] = None


class TripResponse(TripBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    stop_count: Optional[int] = 0
    total_budget: Optional[float] = 0.0

    model_config = ConfigDict(from_attributes=True)


class TripDetailResponse(TripBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    stops: List[TripStopResponse] = []
    expenses: List[ExpenseResponse] = []

    model_config = ConfigDict(from_attributes=True)
