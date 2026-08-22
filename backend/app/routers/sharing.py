import uuid
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.trip import Trip
from app.db.models.share import TripShare
from app.core.security import get_current_user_id
from app.schemas.itinerary import TripItineraryResponse
from app.schemas.expense import BudgetSummaryResponse
from app.services.itinerary_service import ItineraryService
from app.services.budget_service import BudgetService

router = APIRouter(tags=["Trip Sharing & Public Itinerary"])


@router.post("/trips/{trip_id}/share", summary="Generate or activate public share link for a trip")
def create_share_link(
    trip_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed")

    # Check existing active share
    share = db.query(TripShare).filter(TripShare.trip_id == trip_id, TripShare.is_active == True).first()
    if not share:
        token = secrets.token_urlsafe(16)
        share = TripShare(trip_id=trip_id, share_token=token, is_active=True)
        db.add(share)
        trip.is_public = True
        db.commit()
        db.refresh(share)

    return {
        "share_token": share.share_token,
        "public_url": f"/shared/{share.share_token}"
    }


@router.get("/shared/{share_token}", summary="Public read-only itinerary view (No auth required)")
def get_shared_trip(
    share_token: str,
    db: Session = Depends(get_db)
):
    share = db.query(TripShare).filter(TripShare.share_token == share_token, TripShare.is_active == True).first()
    if not share:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shared trip link is invalid or expired")

    trip = share.trip
    itinerary = ItineraryService.get_trip_itinerary(db, trip)
    budget = BudgetService.calculate_trip_budget(db, trip)

    return {
        "trip_id": trip.id,
        "name": trip.name,
        "description": trip.description,
        "cover_image_url": trip.cover_image_url,
        "start_date": trip.start_date.isoformat(),
        "end_date": trip.end_date.isoformat(),
        "author_name": trip.user.full_name if trip.user else "Anonymous Traveler",
        "itinerary": itinerary,
        "budget": budget
    }
