from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict
from app.schemas.city import CityResponse
from app.schemas.itinerary import ItineraryItemResponse


class TripStopBase(BaseModel):
    city_id: str
    arrival_date: date
    departure_date: date
    order_index: int = 1
    budget: float = 0.0
    notes: Optional[str] = None


class TripStopCreate(TripStopBase):
    pass


class TripStopUpdate(BaseModel):
    city_id: Optional[str] = None
    arrival_date: Optional[date] = None
    departure_date: Optional[date] = None
    order_index: Optional[int] = None
    budget: Optional[float] = None
    notes: Optional[str] = None


class TripStopReorder(BaseModel):
    stop_ids: List[str]


class TripStopResponse(TripStopBase):
    id: str
    trip_id: str
    created_at: datetime
    city: Optional[CityResponse] = None
    itinerary_items: List[ItineraryItemResponse] = []

    model_config = ConfigDict(from_attributes=True)
