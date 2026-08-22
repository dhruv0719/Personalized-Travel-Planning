import uuid
from typing import List, Optional
from datetime import date
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.schemas.trip import TripCreate, TripUpdate, TripResponse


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

        if user_id and trip.user_id != str(user_id) and not trip.is_public:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to this trip")

        return trip

    @staticmethod
    def create_trip(db: Session, user_id: uuid.UUID, data: TripCreate) -> Trip:
        trip = Trip(
            user_id=str(user_id),
            name=data.name,
            description=data.description,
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
