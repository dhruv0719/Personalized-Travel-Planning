import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.itinerary_item import ItineraryItem
from app.core.security import get_current_user_id
from app.schemas.itinerary import ItineraryItemUpdate, ItineraryItemResponse, ItineraryItemReorder
from app.core.sanitizer import sanitize_text

router = APIRouter(prefix="/itinerary-items", tags=["Itinerary Items"])


@router.patch("/{item_id}", response_model=ItineraryItemResponse, summary="Update an itinerary item")
def update_itinerary_item(
    item_id: str,
    data: ItineraryItemUpdate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    item = db.query(ItineraryItem).filter(ItineraryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Itinerary item not found")

    if item.trip_stop.trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    new_date = data.date if data.date is not None else item.date
    stop = item.trip_stop
    if not (stop.arrival_date <= new_date <= stop.departure_date):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Activity date must be within stop dates: {stop.arrival_date} to {stop.departure_date}"
        )

    update_data = data.model_dump(exclude_unset=True)
    if "title" in update_data and update_data["title"]:
        update_data["title"] = sanitize_text(update_data["title"])
    if "description" in update_data:
        update_data["description"] = sanitize_text(update_data["description"])
    if "notes" in update_data:
        update_data["notes"] = sanitize_text(update_data["notes"])

    for k, v in update_data.items():
        setattr(item, k, v)

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete an itinerary item")
def delete_itinerary_item(
    item_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    item = db.query(ItineraryItem).filter(ItineraryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Itinerary item not found")

    if item.trip_stop.trip.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you do not own this trip")

    db.delete(item)
    db.commit()
    return None

