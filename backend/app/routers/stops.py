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
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed")

    # Determine order index
    max_order = db.query(TripStop).filter(TripStop.trip_id == trip_id).count()

    stop = TripStop(
        trip_id=trip_id,
        city_id=data.city_id,
        arrival_date=data.arrival_date,
        departure_date=data.departure_date,
        order_index=data.order_index if data.order_index else max_order + 1,
        budget=data.budget,
        notes=data.notes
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
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed")

    update_data = data.model_dump(exclude_unset=True)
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
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed")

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
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed")

    for index, s_id in enumerate(data.stop_ids):
        db.query(TripStop).filter(TripStop.id == s_id, TripStop.trip_id == trip_id).update({"order_index": index + 1})

    db.commit()
    return {"message": "Stops reordered successfully"}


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
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed")

    item = ItineraryItem(
        trip_stop_id=stop_id,
        activity_id=data.activity_id,
        item_type=data.item_type,
        title=data.title,
        description=data.description,
        date=data.date,
        start_time=data.start_time,
        end_time=data.end_time,
        estimated_cost=data.estimated_cost,
        notes=data.notes,
        order_index=data.order_index
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item
