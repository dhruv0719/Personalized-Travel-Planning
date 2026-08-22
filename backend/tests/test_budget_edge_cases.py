import pytest
import uuid
import sys
import os
from datetime import date, timedelta
from pydantic import ValidationError

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.database import Base
from app.db.models.profile import Profile
from app.db.models.city import City
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.db.models.expense import TripExpense
from app.schemas.expense import ExpenseCreate, ExpenseBase, ExpenseUpdate
from app.schemas.trip_stop import TripStopBase, TripStopUpdate
from app.schemas.itinerary import ItineraryItemBase, ItineraryItemUpdate
from app.schemas.activity import ActivityBase, ActivityUpdate
from app.services.budget_service import BudgetService
from app.services.itinerary_service import ItineraryService


# Test DB Engine
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    
    # Create test user and city
    user = Profile(
        id=str(uuid.uuid4()),
        full_name="Test Explorer",
        email="test@explorer.com"
    )
    city = City(
        id=str(uuid.uuid4()),
        name="Paris",
        country="France",
        region="Europe"
    )
    session.add(user)
    session.add(city)
    session.commit()

    yield session

    session.close()
    Base.metadata.drop_all(bind=engine)


# ============================================================================
# Edge Case 2.1: Negative Values Rejection (Validation)
# ============================================================================
def test_2_1_negative_expense_amount_rejected():
    with pytest.raises(ValidationError) as exc:
        ExpenseBase(category="food", amount=-50.0)
    assert "greater than or equal to 0" in str(exc.value)

    with pytest.raises(ValidationError) as exc:
        ExpenseUpdate(amount=-10.50)
    assert "greater than or equal to 0" in str(exc.value)


def test_2_1_negative_stop_budget_rejected():
    with pytest.raises(ValidationError) as exc:
        TripStopBase(
            city_id=str(uuid.uuid4()),
            arrival_date=date(2026, 9, 1),
            departure_date=date(2026, 9, 5),
            budget=-1000.0
        )
    assert "greater than or equal to 0" in str(exc.value)


def test_2_1_negative_itinerary_item_cost_rejected():
    with pytest.raises(ValidationError) as exc:
        ItineraryItemBase(
            title="Museum Tour",
            date=date(2026, 9, 2),
            estimated_cost=-25.0
        )
    assert "greater than or equal to 0" in str(exc.value)


def test_2_1_negative_activity_cost_rejected():
    with pytest.raises(ValidationError) as exc:
        ActivityBase(
            city_id=str(uuid.uuid4()),
            name="Sightseeing Pass",
            category="sightseeing",
            estimated_cost=-15.0
        )
    assert "greater than or equal to 0" in str(exc.value)


# ============================================================================
# Edge Case 2.2: Zero-Cost / Free Activities Handling
# ============================================================================
def test_2_2_zero_cost_activities_and_empty_budget_handling(db_session):
    user = db_session.query(Profile).first()
    city = db_session.query(City).first()

    # 1. Create trip with 0 budget and free activity
    trip = Trip(
        user_id=user.id,
        name="Budget-Free Backpacking",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 3),
        status="upcoming"
    )
    db_session.add(trip)
    db_session.commit()

    stop = TripStop(
        trip_id=trip.id,
        city_id=city.id,
        arrival_date=date(2026, 9, 1),
        departure_date=date(2026, 9, 3),
        budget=0.0
    )
    db_session.add(stop)
    db_session.commit()

    # Free walking tour ($0.00)
    item = ItineraryItem(
        trip_stop_id=stop.id,
        item_type="activity",
        title="Free City Walking Tour",
        date=date(2026, 9, 1),
        estimated_cost=0.0
    )
    db_session.add(item)
    db_session.commit()

    # Budget calculation must not crash with ZeroDivisionError
    summary = BudgetService.calculate_trip_budget(db_session, trip)
    assert summary.total == 0.0
    assert summary.allocated_budget == 0.0
    assert summary.is_over_budget is False
    assert summary.over_budget_amount == 0.0
    assert summary.average_per_day == 0.0
    assert summary.category_percentages["activities"] == 0.0
    assert summary.days == 3

    # Itinerary day calculation
    itin = ItineraryService.get_trip_itinerary(db_session, trip)
    assert itin.total_estimated_cost == 0.0
    assert len(itin.days[0].items) == 1
    assert itin.days[0].items[0].estimated_cost == 0.0


# ============================================================================
# Edge Case 2.3: Floating-Point Precision Rounding
# ============================================================================
def test_2_3_floating_point_precision_aggregation(db_session):
    user = db_session.query(Profile).first()
    city = db_session.query(City).first()

    trip = Trip(
        user_id=user.id,
        name="Precision Test Trip",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 2),
        status="upcoming"
    )
    db_session.add(trip)
    db_session.commit()

    stop = TripStop(
        trip_id=trip.id,
        city_id=city.id,
        arrival_date=date(2026, 9, 1),
        departure_date=date(2026, 9, 2),
        budget=100.0
    )
    db_session.add(stop)
    db_session.commit()

    # Add items with floating-point values: 19.99 + 12.33 + 7.68 = 40.00
    for cost in [19.99, 12.33, 7.68]:
        db_session.add(ItineraryItem(
            trip_stop_id=stop.id,
            item_type="activity",
            title=f"Item {cost}",
            date=date(2026, 9, 1),
            estimated_cost=cost
        ))
    db_session.commit()

    summary = BudgetService.calculate_trip_budget(db_session, trip)
    assert summary.total == 40.00
    assert summary.activities == 40.00
    assert summary.average_per_day == 20.00
    assert summary.remaining_budget == 60.00
    assert summary.budget_usage_percentage == 40.0


# ============================================================================
# Edge Case 2.4: Over-Budget State Calculation
# ============================================================================
def test_2_4_over_budget_state_and_metrics(db_session):
    user = db_session.query(Profile).first()
    city = db_session.query(City).first()

    trip = Trip(
        user_id=user.id,
        name="Luxury Tour",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 5),
        status="upcoming"
    )
    db_session.add(trip)
    db_session.commit()

    # Allocated budget = $1,000.00
    stop = TripStop(
        trip_id=trip.id,
        city_id=city.id,
        arrival_date=date(2026, 9, 1),
        departure_date=date(2026, 9, 5),
        budget=1000.0
    )
    db_session.add(stop)
    db_session.commit()

    # Itinerary items = $850.00
    db_session.add(ItineraryItem(
        trip_stop_id=stop.id,
        item_type="hotel",
        title="Luxury Resort",
        date=date(2026, 9, 1),
        estimated_cost=850.0
    ))

    # Logged expenses = $600.00 -> Total Spend = $1,450.00
    db_session.add(TripExpense(
        trip_id=trip.id,
        category="transport",
        description="First Class Flight",
        amount=600.0
    ))
    db_session.commit()

    summary = BudgetService.calculate_trip_budget(db_session, trip)
    assert summary.allocated_budget == 1000.00
    assert summary.total_itinerary_cost == 850.00
    assert summary.total_expenses_cost == 600.00
    assert summary.total == 1450.00
    assert summary.is_over_budget is True
    assert summary.over_budget_amount == 450.00
    assert summary.remaining_budget == -450.00
    assert summary.budget_usage_percentage == 145.0
    assert summary.accommodation == 850.00
    assert summary.transport == 600.00


# ============================================================================
# Edge Case 2.5: Dynamic Recalculation on Deletion
# ============================================================================
def test_2_5_dynamic_recalculation_on_deletion(db_session):
    user = db_session.query(Profile).first()
    city = db_session.query(City).first()

    trip = Trip(
        user_id=user.id,
        name="Dynamic Recalc Trip",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 3),
        status="upcoming"
    )
    db_session.add(trip)
    db_session.commit()

    stop = TripStop(
        trip_id=trip.id,
        city_id=city.id,
        arrival_date=date(2026, 9, 1),
        departure_date=date(2026, 9, 3),
        budget=500.0
    )
    db_session.add(stop)
    db_session.commit()

    # Add expense of $300
    exp = TripExpense(
        trip_id=trip.id,
        category="food",
        description="Fine Dining Dinner",
        amount=300.0
    )
    db_session.add(exp)
    db_session.commit()

    # Verify total is $300
    s1 = BudgetService.calculate_trip_budget(db_session, trip)
    assert s1.total == 300.00
    assert s1.food == 300.00
    assert s1.remaining_budget == 200.00

    # Delete expense
    db_session.delete(exp)
    db_session.commit()

    # Recalculate
    s2 = BudgetService.calculate_trip_budget(db_session, trip)
    assert s2.total == 0.00
    assert s2.food == 0.00
    assert s2.remaining_budget == 500.00
    assert s2.is_over_budget is False

    # Add item of $250
    item = ItineraryItem(
        trip_stop_id=stop.id,
        item_type="activity",
        title="Helicopter Ride",
        date=date(2026, 9, 2),
        estimated_cost=250.0
    )
    db_session.add(item)
    db_session.commit()

    s3 = BudgetService.calculate_trip_budget(db_session, trip)
    assert s3.total == 250.00
    assert s3.activities == 250.00

    # Delete stop (cascade deletes item)
    db_session.delete(stop)
    db_session.commit()

    s4 = BudgetService.calculate_trip_budget(db_session, trip)
    assert s4.total == 0.00
    assert s4.allocated_budget == 0.00
    assert s4.remaining_budget == 0.00
