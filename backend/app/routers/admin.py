from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.database import get_db
from app.db.models.profile import Profile
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.db.models.city import City
from app.db.models.activity import Activity
from app.schemas.admin import AdminAnalyticsResponse

router = APIRouter(prefix="/admin", tags=["Admin & Platform Analytics"])


@router.get("/analytics", response_model=AdminAnalyticsResponse, summary="Get high-level platform analytics")
def get_analytics(db: Session = Depends(get_db)):
    total_users = db.query(Profile).count()
    total_trips = db.query(Trip).count()
    total_stops = db.query(TripStop).count()
    total_activities = db.query(ItineraryItem).count()

    # Popular cities
    popular_cities_raw = db.query(City.name, City.country, City.popularity_score).order_by(City.popularity_score.desc()).limit(5).all()
    popular_cities = [{"name": c[0], "country": c[1], "score": float(c[2] or 0)} for c in popular_cities_raw]

    # Popular activities
    popular_acts_raw = db.query(Activity.name, Activity.category, Activity.popularity_score).order_by(Activity.popularity_score.desc()).limit(5).all()
    popular_activities = [{"name": a[0], "category": a[1], "score": float(a[2] or 0)} for a in popular_acts_raw]

    # Trip status distribution
    statuses = db.query(Trip.status, func.count(Trip.id)).group_by(Trip.status).all()
    status_dist = {s[0]: s[1] for s in statuses}

    # Monthly trend dummy/sample
    monthly_trend = [
        {"month": "May", "trips": 12, "users": 40},
        {"month": "Jun", "trips": 28, "users": 85},
        {"month": "Jul", "trips": 45, "users": 150},
        {"month": "Aug", "trips": 68, "users": 230},
    ]

    return AdminAnalyticsResponse(
        total_users=max(total_users, 1),
        total_trips=total_trips,
        total_stops=total_stops,
        total_activities_planned=total_activities,
        popular_cities=popular_cities,
        popular_activities=popular_activities,
        trip_status_distribution=status_dist,
        monthly_trend=monthly_trend
    )
