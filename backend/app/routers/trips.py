import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.trip import Trip
from app.core.security import get_current_user_id, get_optional_user_id
from app.schemas.trip import TripCreate, TripUpdate, TripResponse, TripDetailResponse
from app.schemas.itinerary import TripItineraryResponse
from app.schemas.expense import BudgetSummaryResponse
from app.services.trip_service import TripService
from app.services.itinerary_service import ItineraryService
from app.services.budget_service import BudgetService
from app.core.sanitizer import sanitize_text

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.post("", response_model=TripResponse, status_code=status.HTTP_201_CREATED, summary="Create a new trip")
def create_trip(
    data: TripCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = TripService.create_trip(db, user_id, data)
    return TripResponse.model_validate(trip)


@router.get("", response_model=List[TripResponse], summary="List current user's trips")
def list_trips(
    status: Optional[str] = Query(None, description="Filter by status: upcoming, ongoing, completed, draft"),
    search: Optional[str] = Query(None, description="Search trip name"),
    sort_by: str = Query("start_date", description="Sort by: start_date, created_at, name"),
    sort_order: str = Query("asc", description="Sort order: asc, desc"),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    return TripService.get_user_trips(db, user_id, status, search, sort_by, sort_order)


@router.get("/{trip_id}", response_model=TripDetailResponse, summary="Get full trip details with stops")
def get_trip(
    trip_id: str,
    user_id: Optional[uuid.UUID] = Depends(get_optional_user_id),
    db: Session = Depends(get_db)
):
    trip = TripService.get_trip_by_id(db, trip_id, user_id)
    return TripDetailResponse.model_validate(trip)


@router.patch("/{trip_id}", response_model=TripResponse, summary="Update trip")
def update_trip(
    trip_id: str,
    data: TripUpdate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")

    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit your own trips")

    update_data = data.model_dump(exclude_unset=True)
    if "name" in update_data and update_data["name"]:
        update_data["name"] = sanitize_text(update_data["name"])
    if "description" in update_data:
        update_data["description"] = sanitize_text(update_data["description"])

    for key, value in update_data.items():
        setattr(trip, key, value)

    db.commit()
    db.refresh(trip)
    return TripResponse.model_validate(trip)


@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete trip")
def delete_trip(
    trip_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")

    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only delete your own trips")

    db.delete(trip)
    db.commit()
    return None


@router.post("/{trip_id}/clone", response_model=TripResponse, status_code=status.HTTP_201_CREATED, summary="Clone a public, shared, or owned trip")
def clone_trip(
    trip_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    source_trip = TripService.get_trip_by_id(db, trip_id, user_id)
    new_trip = TripService.clone_trip(db, source_trip, user_id)
    return TripResponse.model_validate(new_trip)


@router.get("/{trip_id}/itinerary", response_model=TripItineraryResponse, summary="Get structured day-wise itinerary")
def get_trip_itinerary(
    trip_id: str,
    user_id: Optional[uuid.UUID] = Depends(get_optional_user_id),
    db: Session = Depends(get_db)
):
    trip = TripService.get_trip_by_id(db, trip_id, user_id)
    return ItineraryService.get_trip_itinerary(db, trip)


@router.get("/{trip_id}/budget", response_model=BudgetSummaryResponse, summary="Get budget calculation and cost breakdown")
def get_trip_budget(
    trip_id: str,
    user_id: Optional[uuid.UUID] = Depends(get_optional_user_id),
    db: Session = Depends(get_db)
):
    trip = TripService.get_trip_by_id(db, trip_id, user_id)
    return BudgetService.calculate_trip_budget(db, trip)


@router.get("/{trip_id}/calendar", summary="Get calendar schedule organized by date")
def get_trip_calendar(
    trip_id: str,
    user_id: Optional[uuid.UUID] = Depends(get_optional_user_id),
    db: Session = Depends(get_db)
):
    trip = TripService.get_trip_by_id(db, trip_id, user_id)
    return ItineraryService.get_calendar_view(db, trip)

