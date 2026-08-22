from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class CityBase(BaseModel):
    name: str
    country: str
    region: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    cost_index: Optional[float] = 50.0
    popularity_score: Optional[float] = 80.0


class CityCreate(CityBase):
    pass


class CityUpdate(BaseModel):
    name: Optional[str] = None
    country: Optional[str] = None
    region: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    cost_index: Optional[float] = None
    popularity_score: Optional[float] = None


class CityResponse(CityBase):
    id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
