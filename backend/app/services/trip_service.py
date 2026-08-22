import uuid
from typing import List, Optional
from datetime import date
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.schemas.trip import TripCreate, TripUpdate, TripResponse
from app.core.sanitizer import sanitize_text


class TripService:
    @staticmethod
    def get_user_trips(
        db: Session,
        user_id: uuid.UUID,
        trip_status: Optional[str] = None,
        search: Optional[str] = None,
        sort_by: str = "start_date",
        sort_order: str = "asc",
    ) -> List[TripResponse]:
        query = db.query(Trip).filter(Trip.user_id == str(user_id))

        if trip_status:
            query = query.filter(Trip.status == trip_status)
        if search:
            query = query.filter(Trip.name.ilike(f"%{search}%"))

        if sort_by == "start_date":
            query = query.order_by(Trip.start_date.desc() if sort_order == "desc" else Trip.start_date.asc())
        elif sort_by == "created_at":
            query = query.order_by(Trip.created_at.desc() if sort_order == "desc" else Trip.created_at.asc())
        elif sort_by == "name":
            query = query.order_by(Trip.name.desc() if sort_order == "desc" else Trip.name.asc())

        trips = query.all()

        results = []
        for trip in trips:
            stops = db.query(TripStop).filter(TripStop.trip_id == trip.id).all()
            stop_count = len(stops)
            total_budget = round(sum(float(s.budget or 0.0) for s in stops), 2)
            resp = TripResponse.model_validate(trip)
            resp.stop_count = stop_count
            resp.total_budget = total_budget
            results.append(resp)

        return results

    @staticmethod
    def get_trip_by_id(db: Session, trip_id: str, user_id: Optional[uuid.UUID] = None) -> Trip:
        trip = (
            db.query(Trip)
            .options(joinedload(Trip.stops).joinedload(TripStop.city), joinedload(Trip.expenses))
            .filter(Trip.id == trip_id)
            .first()
        )
        if not trip:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")

        # Edge Case 3.2: Private vs Public Trip Access Control
        if not trip.is_public:
            if not user_id:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authentication required to view this private trip"
                )
            if trip.user_id != str(user_id):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied: you do not have permission to view this private trip"
                )

        return trip

    @staticmethod
    def create_trip(db: Session, user_id: uuid.UUID, data: TripCreate) -> Trip:
        trip = Trip(
            user_id=str(user_id),
            name=sanitize_text(data.name) or "Untitled Trip",
            description=sanitize_text(data.description),
            cover_image_url=data.cover_image_url or "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&auto=format&fit=crop&q=80",
            start_date=data.start_date,
            end_date=data.end_date,
            status=data.status or "upcoming",
            is_public=data.is_public
        )
        db.add(trip)
        db.commit()
        db.refresh(trip)
        return trip

    @staticmethod
    def clone_trip(db: Session, source_trip: Trip, target_user_id: uuid.UUID) -> Trip:
        """
        Deep clones a trip, copying all stops and scheduled itinerary items into target_user_id account.
        """
        new_trip = Trip(
            user_id=str(target_user_id),
            name=f"Copy of {source_trip.name}",
            description=source_trip.description,
            cover_image_url=source_trip.cover_image_url,
            start_date=source_trip.start_date,
            end_date=source_trip.end_date,
            status="upcoming",
            is_public=False
        )
        db.add(new_trip)
        db.commit()
        db.refresh(new_trip)

        # Clone stops & items
        source_stops = db.query(TripStop).filter(TripStop.trip_id == source_trip.id).order_by(TripStop.order_index).all()
        for s in source_stops:
            new_stop = TripStop(
                trip_id=new_trip.id,
                city_id=s.city_id,
                arrival_date=s.arrival_date,
                departure_date=s.departure_date,
                order_index=s.order_index,
                budget=s.budget,
                notes=s.notes
            )
            db.add(new_stop)
            db.commit()
            db.refresh(new_stop)

            # Clone child itinerary items
            items = db.query(ItineraryItem).filter(ItineraryItem.trip_stop_id == s.id).order_by(ItineraryItem.order_index).all()
            for itm in items:
                new_item = ItineraryItem(
                    trip_stop_id=new_stop.id,
                    activity_id=itm.activity_id,
                    item_type=itm.item_type,
                    title=itm.title,
                    description=itm.description,
                    date=itm.date,
                    start_time=itm.start_time,
                    end_time=itm.end_time,
                    estimated_cost=itm.estimated_cost,
                    notes=itm.notes,
                    order_index=itm.order_index
                )
                db.add(new_item)
            db.commit()

        return new_trip
