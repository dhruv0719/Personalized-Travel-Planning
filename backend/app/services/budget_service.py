from typing import Dict, Any
from sqlalchemy.orm import Session
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.db.models.expense import TripExpense
from app.schemas.expense import BudgetSummaryResponse


class BudgetService:
    @staticmethod
    def calculate_trip_budget(db: Session, trip: Trip) -> BudgetSummaryResponse:
        """
        Aggregates estimated costs from itinerary items and explicit expenses
        categorized by transport, accommodation, food, activities, shopping, other.
        """
        start_date = trip.start_date
        end_date = trip.end_date
        if start_date and end_date and start_date > end_date:
            start_date, end_date = end_date, start_date

        # Duration in days
        delta = (end_date - start_date).days
        days = max(1, delta + 1)

        category_totals = {
            "transport": 0.0,
            "accommodation": 0.0,
            "food": 0.0,
            "activities": 0.0,
            "shopping": 0.0,
            "other": 0.0,
        }

        # 1. Aggregate from Itinerary Items across all stops
        stops = db.query(TripStop).filter(TripStop.trip_id == trip.id).all()
        stop_ids = [s.id for s in stops]

        if stop_ids:
            items = db.query(ItineraryItem).filter(ItineraryItem.trip_stop_id.in_(stop_ids)).all()
            for item in items:
                cost = float(item.estimated_cost or 0.0)
                item_type = (item.item_type or "activity").lower()
                
                if item_type in ["transport", "flight", "train", "taxi"]:
                    category_totals["transport"] += cost
                elif item_type in ["hotel", "stay", "accommodation"]:
                    category_totals["accommodation"] += cost
                elif item_type in ["meal", "food", "dining"]:
                    category_totals["food"] += cost
                elif item_type in ["activity", "sightseeing", "tour"]:
                    category_totals["activities"] += cost
                else:
                    category_totals["other"] += cost

        # 2. Aggregate from Explicit Trip Expenses
        expenses = db.query(TripExpense).filter(TripExpense.trip_id == trip.id).all()
        for exp in expenses:
            cost = float(exp.amount or 0.0)
            cat = (exp.category or "other").lower()
            if cat in category_totals:
                category_totals[cat] += cost
            else:
                category_totals["other"] += cost

        total = sum(category_totals.values())
        avg_per_day = total / days if days > 0 else 0.0

        percentages = {}
        for cat, amount in category_totals.items():
            percentages[cat] = round((amount / total * 100.0), 1) if total > 0 else 0.0

        return BudgetSummaryResponse(
            total=round(total, 2),
            transport=round(category_totals["transport"], 2),
            accommodation=round(category_totals["accommodation"], 2),
            food=round(category_totals["food"], 2),
            activities=round(category_totals["activities"], 2),
            shopping=round(category_totals["shopping"], 2),
            other=round(category_totals["other"], 2),
            average_per_day=round(avg_per_day, 2),
            days=days,
            category_percentages=percentages
        )
