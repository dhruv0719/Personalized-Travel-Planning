import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.core.security import get_current_user_id
from app.schemas.trip_stop import TripStopCreate, TripStopUpdate, TripStopReorder, TripStopResponse
from app.schemas.itinerary import ItineraryItemCreate, ItineraryItemResponse
from app.core.sanitizer import sanitize_text

router = APIRouter(tags=["Trip Stops & Sections"])


@router.post("/trips/{trip_id}/stops", response_model=TripStopResponse, status_code=status.HTTP_201_CREATED, summary="Add a city stop to a trip")
def add_stop_to_trip(
    trip_id: str,
    data: TripStopCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    # Stop Outside Trip Boundary validation (1.2)
    if not (trip.start_date <= data.arrival_date <= trip.end_date) or not (trip.start_date <= data.departure_date <= trip.end_date):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stop dates must be within trip range: {trip.start_date} to {trip.end_date}"
        )

    # Overlapping City Stops validation (1.3)
    for existing_stop in trip.stops:
        if (existing_stop.arrival_date == existing_stop.departure_date or 
            data.arrival_date == data.departure_date):
            continue
        if data.arrival_date < existing_stop.departure_date and existing_stop.arrival_date < data.departure_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stop dates overlap with existing stop: {existing_stop.city.name if existing_stop.city else 'City'} ({existing_stop.arrival_date} to {existing_stop.departure_date})"
            )

    # Determine order index
    max_order = db.query(TripStop).filter(TripStop.trip_id == trip_id).count()

    stop = TripStop(
        trip_id=trip_id,
        city_id=data.city_id,
        arrival_date=data.arrival_date,
        departure_date=data.departure_date,
        order_index=data.order_index if data.order_index else max_order + 1,
        budget=data.budget,
        notes=sanitize_text(data.notes)
    )
    db.add(stop)
    db.commit()
    db.refresh(stop)
    return stop


@router.patch("/stops/{stop_id}", response_model=TripStopResponse, summary="Update a stop's dates or notes")
def update_stop(
    stop_id: str,
    data: TripStopUpdate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    stop = db.query(TripStop).filter(TripStop.id == stop_id).first()
    if not stop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Stop not found")
    if stop.trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    new_arrival = data.arrival_date if data.arrival_date is not None else stop.arrival_date
    new_departure = data.departure_date if data.departure_date is not None else stop.departure_date

    trip = stop.trip
    # Stop Outside Trip Boundary validation (1.2)
    if not (trip.start_date <= new_arrival <= trip.end_date) or not (trip.start_date <= new_departure <= trip.end_date):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stop dates must be within trip range: {trip.start_date} to {trip.end_date}"
        )

    # Overlapping City Stops validation (1.3)
    for existing_stop in trip.stops:
        if existing_stop.id == stop_id:
            continue
        if (existing_stop.arrival_date == existing_stop.departure_date or 
            new_arrival == new_departure):
            continue
        if new_arrival < existing_stop.departure_date and existing_stop.arrival_date < new_departure:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stop dates overlap with existing stop: {existing_stop.city.name if existing_stop.city else 'City'} ({existing_stop.arrival_date} to {existing_stop.departure_date})"
            )

    update_data = data.model_dump(exclude_unset=True)
    if "notes" in update_data:
        update_data["notes"] = sanitize_text(update_data["notes"])

    for k, v in update_data.items():
        setattr(stop, k, v)

    db.commit()
    db.refresh(stop)
    return stop


@router.delete("/stops/{stop_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Remove a stop from trip")
def delete_stop(
    stop_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    stop = db.query(TripStop).filter(TripStop.id == stop_id).first()
    if not stop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Stop not found")
    if stop.trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    db.delete(stop)
    db.commit()
    return None


@router.patch("/trips/{trip_id}/stops/reorder", summary="Reorder city stops in a trip")
def reorder_stops(
    trip_id: str,
    data: TripStopReorder,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    if trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    existing_stops = db.query(TripStop).filter(TripStop.trip_id == trip_id).all()
    existing_ids = {s.id for s in existing_stops}

    # 1. Reject duplicate stop IDs (Edge Case 4.3)
    if len(data.stop_ids) != len(set(data.stop_ids)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Corrupted reorder payload: duplicate stop IDs detected"
        )

    # 2. Reject partial or foreign stop ID lists (Edge Case 4.3)
    if set(data.stop_ids) != existing_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Corrupted reorder payload: must provide the complete set of stop IDs belonging to this trip"
        )

    # 3. Apply sequence order indexes
    for index, s_id in enumerate(data.stop_ids):
        db.query(TripStop).filter(TripStop.id == s_id, TripStop.trip_id == trip_id).update({"order_index": index + 1})

    db.commit()
    return {"message": "Stops reordered successfully", "reordered_count": len(data.stop_ids)}


@router.post("/stops/{stop_id}/itinerary-items", response_model=ItineraryItemResponse, status_code=status.HTTP_201_CREATED, summary="Add item to a stop")
def add_itinerary_item(
    stop_id: str,
    data: ItineraryItemCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    stop = db.query(TripStop).filter(TripStop.id == stop_id).first()
    if not stop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Stop not found")
    if stop.trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    # Date window validation (1.5)
    if not (stop.arrival_date <= data.date <= stop.departure_date):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Activity date must be within stop dates: {stop.arrival_date} to {stop.departure_date}"
        )

    # Time overlap validation
    if data.start_time and data.end_time:
        if data.start_time >= data.end_time:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="End time must be after start time"
            )
        
        from app.services.itinerary_service import ItineraryService
        if ItineraryService.check_time_overlap(
            db=db,
            trip_id=stop.trip_id,
            item_date=data.date,
            start_time=data.start_time,
            end_time=data.end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Time block is already scheduled with another activity."
            )

    item = ItineraryItem(
        trip_stop_id=stop_id,
        activity_id=data.activity_id,
        item_type=data.item_type,
        title=sanitize_text(data.title) or "Scheduled Activity",
        description=sanitize_text(data.description),
        date=data.date,
        start_time=data.start_time,
        end_time=data.end_time,
        estimated_cost=data.estimated_cost,
        notes=sanitize_text(data.notes),
        order_index=data.order_index
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item
