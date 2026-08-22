from datetime import timedelta, date, time
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session, joinedload
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.schemas.itinerary import (
    TripItineraryResponse,
    DayItineraryResponse,
    ItineraryItemResponse,
)


class ItineraryService:
    @staticmethod
    def get_trip_itinerary(db: Session, trip: Trip) -> TripItineraryResponse:
        """
        Organizes all stops and itinerary items of a trip into a clean day-by-day structured itinerary.
        """
        stops = (
            db.query(TripStop)
            .options(joinedload(TripStop.city), joinedload(TripStop.itinerary_items).joinedload(ItineraryItem.activity))
            .filter(TripStop.trip_id == trip.id)
            .order_by(TripStop.order_index)
            .all()
        )

        # Collect items by date
        date_map: Dict[date, Dict[str, Any]] = {}

        # Initialize all days between start_date and end_date
        start_date = trip.start_date
        end_date = trip.end_date
        if start_date and end_date and start_date > end_date:
            start_date, end_date = end_date, start_date

        current_date = start_date
        day_count = 1
        while current_date <= end_date:
            date_map[current_date] = {
                "date": current_date,
                "day_number": day_count,
                "city_name": "General Trip",
                "items": [],
                "total_cost": 0.0
            }
            current_date += timedelta(days=1)
            day_count += 1

        # Populate city names and items from stops
        for stop in stops:
            city_name = stop.city.name if stop.city else "Stop"
            arrival_date = stop.arrival_date
            departure_date = stop.departure_date
            if arrival_date and departure_date and arrival_date > departure_date:
                arrival_date, departure_date = departure_date, arrival_date

            stop_curr = arrival_date
            while stop_curr <= departure_date:
                if stop_curr in date_map:
                    date_map[stop_curr]["city_name"] = city_name
                stop_curr += timedelta(days=1)

            for item in stop.itinerary_items:
                i_date = item.date
                item_schema = ItineraryItemResponse.model_validate(item)
                if i_date in date_map:
                    date_map[i_date]["items"].append(item_schema)
                    date_map[i_date]["total_cost"] += float(item.estimated_cost or 0.0)
                else:
                    # Date outside trip start/end
                    date_map[i_date] = {
                        "date": i_date,
                        "day_number": len(date_map) + 1,
                        "city_name": city_name,
                        "items": [item_schema],
                        "total_cost": float(item.estimated_cost or 0.0)
                    }

        # Sort days chronologically
        sorted_days = []
        total_estimated = 0.0
        for d in sorted(date_map.keys()):
            day_data = date_map[d]
            # sort items by order_index / start_time
            day_data["items"].sort(key=lambda x: (x.order_index, x.start_time or ""))
            day_data["total_cost"] = round(day_data["total_cost"], 2)
            sorted_days.append(DayItineraryResponse(**day_data))
            total_estimated += day_data["total_cost"]

        return TripItineraryResponse(
            trip_id=trip.id,
            trip_name=trip.name,
            days=sorted_days,
            total_estimated_cost=round(total_estimated, 2)
        )

    @staticmethod
    def get_calendar_view(db: Session, trip: Trip) -> Dict[str, List[Dict[str, Any]]]:
        """
        Organizes all items by date string (YYYY-MM-DD) for the interactive Calendar/Timeline component.
        """
        itinerary = ItineraryService.get_trip_itinerary(db, trip)
        calendar_dict: Dict[str, List[Dict[str, Any]]] = {}

        for day in itinerary.days:
            date_key = day.date.isoformat()
            calendar_dict[date_key] = [
                {
                    "id": item.id,
                    "title": item.title,
                    "item_type": item.item_type,
                    "city_name": day.city_name,
                    "start_time": item.start_time.isoformat() if item.start_time else None,
                    "end_time": item.end_time.isoformat() if item.end_time else None,
                    "estimated_cost": item.estimated_cost,
                    "order_index": item.order_index,
                }
                for item in day.items
            ]

        return calendar_dict

    @staticmethod
    def check_time_overlap(
        db: Session,
        trip_id: str,
        item_date: date,
        start_time: time,
        end_time: time,
        exclude_item_id: Optional[str] = None
    ) -> bool:
        """
        Returns True if there is an overlapping itinerary item on the same date for the given trip.
        """
        # 1. Get all stop IDs for this trip
        stops = db.query(TripStop).filter(TripStop.trip_id == trip_id).all()
        stop_ids = [s.id for s in stops]
        if not stop_ids:
            return False

        # 2. Get all itinerary items on the same date for these stops
        query = db.query(ItineraryItem).filter(
            ItineraryItem.trip_stop_id.in_(stop_ids),
            ItineraryItem.date == item_date,
            ItineraryItem.start_time.isnot(None),
            ItineraryItem.end_time.isnot(None)
        )
        if exclude_item_id:
            query = query.filter(ItineraryItem.id != exclude_item_id)
            
        existing_items = query.all()

        # 3. Check for overlaps: new_start < existing_end AND existing_start < new_end
        for item in existing_items:
            if start_time < item.end_time and item.start_time < end_time:
                return True

        return False
