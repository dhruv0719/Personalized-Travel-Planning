from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ActivityBase(BaseModel):
    city_id: str
    name: str
    description: Optional[str] = None
    category: str
    image_url: Optional[str] = None
    duration_minutes: Optional[int] = 120
    estimated_cost: float = 0.0
    popularity_score: Optional[float] = 85.0


class ActivityCreate(ActivityBase):
    pass


class ActivityUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    duration_minutes: Optional[int] = None
    estimated_cost: Optional[float] = None
    popularity_score: Optional[float] = None


class ActivityResponse(ActivityBase):
    id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
