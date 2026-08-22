from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field, model_validator
from app.schemas.city import CityResponse
from app.schemas.itinerary import ItineraryItemResponse


class TripStopBase(BaseModel):
    city_id: str
    arrival_date: date
    departure_date: date
    order_index: int = 1
    budget: float = Field(0.0, ge=0, description="Stop budget allocation must be non-negative")
    notes: Optional[str] = None

    @model_validator(mode="after")
    def check_dates(self) -> "TripStopBase":
        if self.arrival_date and self.departure_date and self.arrival_date > self.departure_date:
            raise ValueError("Arrival date cannot be after departure date")
        return self


class TripStopCreate(TripStopBase):
    pass


class TripStopUpdate(BaseModel):
    city_id: Optional[str] = None
    arrival_date: Optional[date] = None
    departure_date: Optional[date] = None
    order_index: Optional[int] = None
    budget: Optional[float] = Field(None, ge=0, description="Stop budget allocation must be non-negative")
    notes: Optional[str] = None

    @model_validator(mode="after")
    def check_dates(self) -> "TripStopUpdate":
        if self.arrival_date is not None and self.departure_date is not None:
            if self.arrival_date > self.departure_date:
                raise ValueError("Arrival date cannot be after departure date")
        return self


class TripStopReorder(BaseModel):
    stop_ids: List[str]


class TripStopResponse(TripStopBase):
    id: str
    trip_id: str
    created_at: datetime
    city: Optional[CityResponse] = None
    itinerary_items: List[ItineraryItemResponse] = []

    model_config = ConfigDict(from_attributes=True)
