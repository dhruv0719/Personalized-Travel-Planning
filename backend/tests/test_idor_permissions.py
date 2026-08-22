import pytest
import uuid
import sys
import os
from datetime import date
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.db.database import Base, engine, get_db, SessionLocal
from app.db.models.profile import Profile
from app.db.models.city import City
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.db.models.expense import TripExpense
from app.db.models.share import TripShare
from app.core.sanitizer import sanitize_text

client = TestClient(app)

USER_A_ID = str(uuid.uuid4())
USER_B_ID = str(uuid.uuid4())


@pytest.fixture(scope="function", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Create User A & User B
    user_a = Profile(id=USER_A_ID, full_name="User Alpha", email="alpha@test.com")
    user_b = Profile(id=USER_B_ID, full_name="User Beta", email="beta@test.com")
    city = City(id=str(uuid.uuid4()), name="Tokyo", country="Japan", region="Asia")

    db.add(user_a)
    db.add(user_b)
    db.add(city)
    db.commit()

    yield db

    db.close()
    Base.metadata.drop_all(bind=engine)


def auth_headers(user_id: str):
    return {"Authorization": f"Bearer {user_id}"}


# ============================================================================
# Edge Case 3.1: Insecure Direct Object Reference (IDOR) Protection
# ============================================================================
def test_3_1_idor_trip_stop_item_expense_mutations_blocked(setup_test_db):
    db = setup_test_db
    city = db.query(City).first()

    # 1. User A creates a trip, stop, item, and expense
    trip_a = Trip(
        user_id=USER_A_ID,
        name="User A Secret Trip",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 10),
        is_public=False
    )
    db.add(trip_a)
    db.commit()

    stop_a = TripStop(
        trip_id=trip_a.id,
        city_id=city.id,
        arrival_date=date(2026, 9, 1),
        departure_date=date(2026, 9, 5),
        budget=500.0
    )
    db.add(stop_a)
    db.commit()

    item_a = ItineraryItem(
        trip_stop_id=stop_a.id,
        item_type="activity",
        title="Secret Activity",
        date=date(2026, 9, 2),
        estimated_cost=50.0
    )
    db.add(item_a)

    expense_a = TripExpense(
        trip_id=trip_a.id,
        category="food",
        amount=100.0
    )
    db.add(expense_a)
    db.commit()

    # 2. User B attempts to modify User A's Trip -> 403 Forbidden
    res = client.patch(f"/api/v1/trips/{trip_a.id}", json={"name": "Hacked Name"}, headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # User B attempts to delete User A's Trip -> 403 Forbidden
    res = client.delete(f"/api/v1/trips/{trip_a.id}", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # User B attempts to add a stop to User A's Trip -> 403 Forbidden
    res = client.post(
        f"/api/v1/trips/{trip_a.id}/stops",
        json={"city_id": city.id, "arrival_date": "2026-09-06", "departure_date": "2026-09-08", "budget": 200},
        headers=auth_headers(USER_B_ID)
    )
    assert res.status_code == 403

    # User B attempts to update User A's Stop -> 403 Forbidden
    res = client.patch(f"/api/v1/stops/{stop_a.id}", json={"budget": 9999}, headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # User B attempts to delete User A's Stop -> 403 Forbidden
    res = client.delete(f"/api/v1/stops/{stop_a.id}", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # User B attempts to add an itinerary item to User A's Stop -> 403 Forbidden
    res = client.post(
        f"/api/v1/stops/{stop_a.id}/itinerary-items",
        json={"title": "Hacked Item", "date": "2026-09-03", "estimated_cost": 0},
        headers=auth_headers(USER_B_ID)
    )
    assert res.status_code == 403

    # User B attempts to update User A's Itinerary Item -> 403 Forbidden
    res = client.patch(f"/api/v1/itinerary-items/{item_a.id}", json={"title": "Modified Title"}, headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # User B attempts to delete User A's Itinerary Item -> 403 Forbidden
    res = client.delete(f"/api/v1/itinerary-items/{item_a.id}", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # User B attempts to add expense to User A's Trip -> 403 Forbidden
    res = client.post(
        "/api/v1/budget/expenses",
        json={"trip_id": trip_a.id, "category": "food", "amount": 50},
        headers=auth_headers(USER_B_ID)
    )
    assert res.status_code == 403

    # User B attempts to delete User A's Expense -> 403 Forbidden
    res = client.delete(f"/api/v1/budget/expenses/{expense_a.id}", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403


# ============================================================================
# Edge Case 3.2: Private vs Public Trip Isolation
# ============================================================================
def test_3_2_private_trip_access_isolation(setup_test_db):
    db = setup_test_db
    trip = Trip(
        user_id=USER_A_ID,
        name="Top Secret Private Trip",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 5),
        is_public=False
    )
    db.add(trip)
    db.commit()

    # 1. Unauthenticated request to private trip -> 401 Unauthorized
    res = client.get(f"/api/v1/trips/{trip.id}")
    assert res.status_code == 401

    # 2. User B request to private trip -> 403 Forbidden
    res = client.get(f"/api/v1/trips/{trip.id}", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # 3. User B request to private itinerary -> 403 Forbidden
    res = client.get(f"/api/v1/trips/{trip.id}/itinerary", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # 4. User B request to private budget -> 403 Forbidden
    res = client.get(f"/api/v1/trips/{trip.id}/budget", headers=auth_headers(USER_B_ID))
    assert res.status_code == 403

    # 5. Owner User A request -> 200 OK
    res = client.get(f"/api/v1/trips/{trip.id}", headers=auth_headers(USER_A_ID))
    assert res.status_code == 200

    # 6. Make trip public: Anyone can read, but User B still cannot modify
    trip.is_public = True
    db.commit()

    res = client.get(f"/api/v1/trips/{trip.id}")
    assert res.status_code == 200

    res = client.patch(f"/api/v1/trips/{trip.id}", json={"name": "Public Edit Attempt"}, headers=auth_headers(USER_B_ID))
    assert res.status_code == 403


# ============================================================================
# Edge Case 3.3: Revoked / Inactive Share Token
# ============================================================================
def test_3_3_revoked_share_token_access(setup_test_db):
    db = setup_test_db
    trip = Trip(
        user_id=USER_A_ID,
        name="Sharable Vacation",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 5),
        is_public=True
    )
    db.add(trip)
    db.commit()

    # 1. Create Share Link
    res = client.post(f"/api/v1/trips/{trip.id}/share", headers=auth_headers(USER_A_ID))
    assert res.status_code == 200
    token = res.json()["share_token"]

    # 2. Access with active share token -> 200 OK
    res = client.get(f"/api/v1/shared/{token}")
    assert res.status_code == 200
    assert res.json()["name"] == "Sharable Vacation"

    # 3. Owner revokes share link
    res = client.delete(f"/api/v1/trips/{trip.id}/share", headers=auth_headers(USER_A_ID))
    assert res.status_code == 200

    # 4. Access with revoked share token -> 404 Not Found
    res = client.get(f"/api/v1/shared/{token}")
    assert res.status_code == 404
    assert "deactivated" in res.json()["detail"]


# ============================================================================
# Edge Case 3.4: Deep Trip Cloning from Shared View
# ============================================================================
def test_3_4_clone_shared_trip_creates_isolated_copy(setup_test_db):
    db = setup_test_db
    city = db.query(City).first()

    trip = Trip(
        user_id=USER_A_ID,
        name="Original Master Trip",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 5),
        is_public=True
    )
    db.add(trip)
    db.commit()

    stop = TripStop(
        trip_id=trip.id,
        city_id=city.id,
        arrival_date=date(2026, 9, 1),
        departure_date=date(2026, 9, 5),
        budget=800.0
    )
    db.add(stop)
    db.commit()

    item = ItineraryItem(
        trip_stop_id=stop.id,
        item_type="activity",
        title="Tokyo Tower Visit",
        date=date(2026, 9, 2),
        estimated_cost=30.0
    )
    db.add(item)
    db.commit()

    # Generate share link
    share_res = client.post(f"/api/v1/trips/{trip.id}/share", headers=auth_headers(USER_A_ID))
    token = share_res.json()["share_token"]

    # User B clones the shared trip
    clone_res = client.post(f"/api/v1/shared/{token}/clone", headers=auth_headers(USER_B_ID))
    assert clone_res.status_code == 201
    cloned_data = clone_res.json()
    cloned_id = cloned_data["id"]

    assert cloned_data["name"] == "Copy of Original Master Trip"
    assert cloned_data["user_id"] == USER_B_ID

    # User B can now edit their own cloned trip
    edit_res = client.patch(f"/api/v1/trips/{cloned_id}", json={"name": "User B Customized Trip"}, headers=auth_headers(USER_B_ID))
    assert edit_res.status_code == 200
    assert edit_res.json()["name"] == "User B Customized Trip"

    # User A's original trip remains untouched
    original_trip = db.query(Trip).filter(Trip.id == trip.id).first()
    assert original_trip.name == "Original Master Trip"


# ============================================================================
# Edge Case 3.5: XSS and Script Injection Sanitization
# ============================================================================
def test_3_5_xss_and_script_injection_sanitization(setup_test_db):
    malicious_name = "<script>alert('xss')</script>Paris Summer Trip"
    malicious_desc = "<script src='http://evil.com/payload.js'></script>Visiting <b>Eiffel Tower</b> and <iframe src='http://bad.com'></iframe>"

    res = client.post(
        "/api/v1/trips",
        json={
            "name": malicious_name,
            "description": malicious_desc,
            "start_date": "2026-09-01",
            "end_date": "2026-09-10"
        },
        headers=auth_headers(USER_A_ID)
    )
    assert res.status_code == 201
    data = res.json()

    # Verify script and HTML tags are sanitized
    assert "<script>" not in data["name"]
    assert "alert('xss')" not in data["name"]
    assert data["name"] == "Paris Summer Trip"

    assert "<script" not in data["description"]
    assert "<iframe" not in data["description"]
    assert "<b>" not in data["description"]
    assert "Visiting Eiffel Tower and" in data["description"]
