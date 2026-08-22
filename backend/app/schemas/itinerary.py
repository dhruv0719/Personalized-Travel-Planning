from datetime import date, time, datetime
from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict, Field, model_validator
from app.schemas.activity import ActivityResponse


class ItineraryItemBase(BaseModel):
    trip_stop_id: Optional[str] = None
    activity_id: Optional[str] = None
    item_type: str = "activity"  # activity, transport, hotel, meal, other
    title: str
    description: Optional[str] = None
    date: date
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    estimated_cost: float = Field(0.0, ge=0, description="Estimated cost must be non-negative")
    notes: Optional[str] = None
    order_index: int = 1

    @model_validator(mode="after")
    def check_times(self) -> "ItineraryItemBase":
        if self.start_time is not None and self.end_time is not None:
            if self.start_time >= self.end_time:
                raise ValueError("End time must be after start time")
        return self


class ItineraryItemCreate(ItineraryItemBase):
    pass


class ItineraryItemUpdate(BaseModel):
    activity_id: Optional[str] = None
    item_type: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[date] = None
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    estimated_cost: Optional[float] = Field(None, ge=0, description="Estimated cost must be non-negative")
    notes: Optional[str] = None
    order_index: Optional[int] = None

    @model_validator(mode="after")
    def check_times(self) -> "ItineraryItemUpdate":
        if self.start_time is not None and self.end_time is not None:
            if self.start_time >= self.end_time:
                raise ValueError("End time must be after start time")
        return self


class ItineraryItemReorder(BaseModel):
    item_ids: List[str]


class ItineraryItemResponse(ItineraryItemBase):
    id: str
    created_at: datetime
    updated_at: datetime
    activity: Optional[ActivityResponse] = None

    model_config = ConfigDict(from_attributes=True)


class DayItineraryResponse(BaseModel):
    date: date
    day_number: int
    city_name: str
    items: List[ItineraryItemResponse] = []
    total_cost: float = 0.0


class TripItineraryResponse(BaseModel):
    trip_id: str
    trip_name: str
    days: List[DayItineraryResponse] = []
    total_estimated_cost: float = 0.0
