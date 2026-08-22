from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class ActivityBase(BaseModel):
    city_id: str
    name: str
    description: Optional[str] = None
    category: str
    image_url: Optional[str] = None
    duration_minutes: Optional[int] = 120
    estimated_cost: float = Field(0.0, ge=0, description="Estimated cost must be non-negative")
    popularity_score: Optional[float] = 85.0


class ActivityCreate(ActivityBase):
    pass


class ActivityUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    duration_minutes: Optional[int] = None
    estimated_cost: Optional[float] = Field(None, ge=0, description="Estimated cost must be non-negative")
    popularity_score: Optional[float] = None


class ActivityResponse(ActivityBase):
    id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
