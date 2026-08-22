from typing import List, Dict, Any
from pydantic import BaseModel
from app.schemas.city import CityResponse
from app.schemas.activity import ActivityResponse


class AdminAnalyticsResponse(BaseModel):
    total_users: int
    total_trips: int
    total_stops: int
    total_activities_planned: int
    popular_cities: List[Dict[str, Any]]
    popular_activities: List[Dict[str, Any]]
    trip_status_distribution: Dict[str, int]
    monthly_trend: List[Dict[str, Any]]
