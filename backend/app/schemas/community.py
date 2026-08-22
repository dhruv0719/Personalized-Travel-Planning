from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict
from app.schemas.profile import ProfileResponse


class CommunityPostBase(BaseModel):
    title: str
    content: str
    trip_id: Optional[str] = None
    image_url: Optional[str] = None


class CommunityPostCreate(CommunityPostBase):
    pass


class CommunityPostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    image_url: Optional[str] = None


class CommunityPostResponse(CommunityPostBase):
    id: str
    user_id: str
    likes_count: int = 0
    created_at: datetime
    updated_at: datetime
    author: Optional[ProfileResponse] = None

    model_config = ConfigDict(from_attributes=True)
