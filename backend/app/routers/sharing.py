import uuid
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.trip import Trip
from app.db.models.share import TripShare
from app.core.security import get_current_user_id
from app.schemas.trip import TripResponse
from app.schemas.itinerary import TripItineraryResponse
from app.schemas.expense import BudgetSummaryResponse
from app.services.itinerary_service import ItineraryService
from app.services.budget_service import BudgetService
from app.services.trip_service import TripService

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
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    # Check existing share
    share = db.query(TripShare).filter(TripShare.trip_id == trip_id).first()
    if not share:
        token = secrets.token_urlsafe(16)
        share = TripShare(trip_id=trip_id, share_token=token, is_active=True)
        db.add(share)
    else:
        share.is_active = True

    trip.is_public = True
    db.commit()
    db.refresh(share)

    return {
        "share_token": share.share_token,
        "public_url": f"/shared/{share.share_token}"
    }


@router.delete("/trips/{trip_id}/share", summary="Revoke or deactivate public share link")
def revoke_share_link(
    trip_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    shares = db.query(TripShare).filter(TripShare.trip_id == trip_id).all()
    for s in shares:
        s.is_active = False
    trip.is_public = False
    db.commit()
    return {"message": "Share link revoked successfully", "is_active": False}


@router.get("/shared/{share_token}", summary="Public read-only itinerary view (No auth required)")
def get_shared_trip(
    share_token: str,
    db: Session = Depends(get_db)
):
    # Edge Case 3.3: Revoked / Inactive Share Token rejection
    share = db.query(TripShare).filter(TripShare.share_token == share_token).first()
    if not share or not share.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shared trip link is invalid, expired, or has been deactivated"
        )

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


@router.post("/shared/{share_token}/clone", response_model=TripResponse, status_code=status.HTTP_201_CREATED, summary="Clone a shared trip into user's account")
def clone_shared_trip(
    share_token: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    share = db.query(TripShare).filter(TripShare.share_token == share_token).first()
    if not share or not share.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shared trip link is invalid, expired, or has been deactivated"
        )

    new_trip = TripService.clone_trip(db, share.trip, user_id)
    return TripResponse.model_validate(new_trip)

