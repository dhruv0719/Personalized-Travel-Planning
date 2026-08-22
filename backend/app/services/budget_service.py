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
        Tracks allocated budget vs actual/estimated spend and provides over-budget metrics.
        """
        start_date = trip.start_date
        end_date = trip.end_date
        if start_date and end_date and start_date > end_date:
            start_date, end_date = end_date, start_date

        # Duration in days
        delta = (end_date - start_date).days if (start_date and end_date) else 0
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

        # Calculate total allocated budget across all stops
        allocated_budget = round(sum(float(s.budget or 0.0) for s in stops), 2)
        total_itinerary_cost = 0.0

        if stop_ids:
            items = db.query(ItineraryItem).filter(ItineraryItem.trip_stop_id.in_(stop_ids)).all()
            for item in items:
                cost = max(0.0, float(item.estimated_cost or 0.0))
                total_itinerary_cost += cost
                item_type = (item.item_type or "activity").lower()
                
                if item_type in ["transport", "flight", "train", "taxi", "bus", "ferry"]:
                    category_totals["transport"] += cost
                elif item_type in ["hotel", "stay", "accommodation", "resort", "hostel", "airbnb"]:
                    category_totals["accommodation"] += cost
                elif item_type in ["meal", "food", "dining", "restaurant", "cafe", "bar"]:
                    category_totals["food"] += cost
                elif item_type in ["activity", "sightseeing", "tour", "museum", "attraction", "event"]:
                    category_totals["activities"] += cost
                elif item_type in ["shopping", "souvenir"]:
                    category_totals["shopping"] += cost
                else:
                    category_totals["other"] += cost

        # 2. Aggregate from Explicit Trip Expenses
        expenses = db.query(TripExpense).filter(TripExpense.trip_id == trip.id).all()
        total_expenses_cost = 0.0
        for exp in expenses:
            cost = max(0.0, float(exp.amount or 0.0))
            total_expenses_cost += cost
            cat = (exp.category or "other").lower()
            if cat in category_totals:
                category_totals[cat] += cost
            else:
                category_totals["other"] += cost

        # Round category totals to 2 decimal places to prevent floating-point drift
        for cat in category_totals:
            category_totals[cat] = round(category_totals[cat], 2)

        total_itinerary_cost = round(total_itinerary_cost, 2)
        total_expenses_cost = round(total_expenses_cost, 2)
        total = round(sum(category_totals.values()), 2)
        avg_per_day = round((total / days), 2) if days > 0 else 0.0

        # Over-budget calculation
        remaining_budget = round(allocated_budget - total, 2)
        is_over_budget = (total > allocated_budget) if allocated_budget > 0 else False
        over_budget_amount = round(max(0.0, total - allocated_budget), 2) if allocated_budget > 0 else 0.0
        budget_usage_percentage = round((total / allocated_budget * 100.0), 1) if allocated_budget > 0 else 0.0

        percentages = {}
        for cat, amount in category_totals.items():
            percentages[cat] = round((amount / total * 100.0), 1) if total > 0 else 0.0

        return BudgetSummaryResponse(
            total=total,
            allocated_budget=allocated_budget,
            total_itinerary_cost=total_itinerary_cost,
            total_expenses_cost=total_expenses_cost,
            remaining_budget=remaining_budget,
            is_over_budget=is_over_budget,
            over_budget_amount=over_budget_amount,
            budget_usage_percentage=budget_usage_percentage,
            transport=category_totals["transport"],
            accommodation=category_totals["accommodation"],
            food=category_totals["food"],
            activities=category_totals["activities"],
            shopping=category_totals["shopping"],
            other=category_totals["other"],
            average_per_day=avg_per_day,
            days=days,
            category_percentages=percentages
        )
