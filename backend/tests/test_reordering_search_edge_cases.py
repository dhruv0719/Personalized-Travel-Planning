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
from app.db.models.activity import Activity
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem

client = TestClient(app)

TEST_USER_ID = str(uuid.uuid4())
FOREIGN_USER_ID = str(uuid.uuid4())


@pytest.fixture(scope="function", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Create test users
    user = Profile(id=TEST_USER_ID, full_name="Test Explorer", email="explorer@test.com")
    foreign_user = Profile(id=FOREIGN_USER_ID, full_name="Foreign Explorer", email="foreign@test.com")
    db.add(user)
    db.add(foreign_user)
    db.commit()

    yield db

    db.close()
    Base.metadata.drop_all(bind=engine)


def auth_headers(user_id: str = TEST_USER_ID):
    return {"Authorization": f"Bearer {user_id}"}


# ============================================================================
# Section 4: Multi-Stop Reordering & Sequence Integrity (4.1 to 4.3)
# ============================================================================

def test_4_1_stop_reordering_sequence_integrity(setup_test_db):
    db = setup_test_db
    c1 = City(id=str(uuid.uuid4()), name="Paris", country="France", region="Europe")
    c2 = City(id=str(uuid.uuid4()), name="Rome", country="Italy", region="Europe")
    c3 = City(id=str(uuid.uuid4()), name="Tokyo", country="Japan", region="Asia")
    db.add_all([c1, c2, c3])
    db.commit()

    trip = Trip(
        user_id=TEST_USER_ID,
        name="Grand World Tour",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 20),
        is_public=True
    )
    db.add(trip)
    db.commit()

    stop1 = TripStop(trip_id=trip.id, city_id=c1.id, arrival_date=date(2026, 9, 1), departure_date=date(2026, 9, 5), order_index=1)
    stop2 = TripStop(trip_id=trip.id, city_id=c2.id, arrival_date=date(2026, 9, 6), departure_date=date(2026, 9, 10), order_index=2)
    stop3 = TripStop(trip_id=trip.id, city_id=c3.id, arrival_date=date(2026, 9, 11), departure_date=date(2026, 9, 16), order_index=3)
    db.add_all([stop1, stop2, stop3])
    db.commit()

    # Reorder stops: move Stop 3 (Tokyo) first, Stop 1 (Paris) last -> [stop3, stop2, stop1]
    reorder_payload = {"stop_ids": [stop3.id, stop2.id, stop1.id]}
    res = client.patch(f"/api/v1/trips/{trip.id}/stops/reorder", json=reorder_payload, headers=auth_headers())
    assert res.status_code == 200
    assert res.json()["reordered_count"] == 3

    # Check updated sequence indexes in database
    db.refresh(stop1)
    db.refresh(stop2)
    db.refresh(stop3)

    assert stop3.order_index == 1
    assert stop2.order_index == 2
    assert stop1.order_index == 3


def test_4_2_cascade_deletion_of_stops(setup_test_db):
    db = setup_test_db
    city = City(id=str(uuid.uuid4()), name="London", country="United Kingdom", region="Europe")
    db.add(city)
    db.commit()

    trip = Trip(
        user_id=TEST_USER_ID,
        name="London Getaway",
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 10),
        is_public=True
    )
    db.add(trip)
    db.commit()

    stop = TripStop(trip_id=trip.id, city_id=city.id, arrival_date=date(2026, 9, 1), departure_date=date(2026, 9, 5))
    db.add(stop)
    db.commit()

    # Add 5 child itinerary items to the stop
    items = []
    for i in range(5):
        itm = ItineraryItem(
            trip_stop_id=stop.id,
            item_type="activity",
            title=f"London Activity {i+1}",
            date=date(2026, 9, 2),
            estimated_cost=25.0 * (i + 1),
            order_index=i + 1
        )
        items.append(itm)
    db.add_all(items)
    db.commit()

    # Confirm items exist
    assert db.query(ItineraryItem).filter(ItineraryItem.trip_stop_id == stop.id).count() == 5

    # Delete the stop via API
    res = client.delete(f"/api/v1/stops/{stop.id}", headers=auth_headers())
    assert res.status_code == 204

    # Verify stop AND all 5 itinerary items are deleted (cascade delete without orphaned rows)
    assert db.query(TripStop).filter(TripStop.id == stop.id).first() is None
    assert db.query(ItineraryItem).filter(ItineraryItem.trip_stop_id == stop.id).count() == 0


def test_4_3_corrupted_or_partial_reorder_payload_rejected(setup_test_db):
    db = setup_test_db
    c1 = City(id=str(uuid.uuid4()), name="Madrid", country="Spain", region="Europe")
    c2 = City(id=str(uuid.uuid4()), name="Barcelona", country="Spain", region="Europe")
    db.add_all([c1, c2])
    db.commit()

    trip = Trip(user_id=TEST_USER_ID, name="Spain Tour", start_date=date(2026, 9, 1), end_date=date(2026, 9, 10))
    db.add(trip)
    db.commit()

    s1 = TripStop(trip_id=trip.id, city_id=c1.id, arrival_date=date(2026, 9, 1), departure_date=date(2026, 9, 4), order_index=1)
    s2 = TripStop(trip_id=trip.id, city_id=c2.id, arrival_date=date(2026, 9, 5), departure_date=date(2026, 9, 8), order_index=2)
    db.add_all([s1, s2])
    db.commit()

    # 1. Duplicate IDs in payload -> 400 Bad Request
    res = client.patch(
        f"/api/v1/trips/{trip.id}/stops/reorder",
        json={"stop_ids": [s1.id, s1.id]},
        headers=auth_headers()
    )
    assert res.status_code == 400
    assert "duplicate" in res.json()["detail"].lower()

    # 2. Missing stop ID in payload -> 400 Bad Request
    res = client.patch(
        f"/api/v1/trips/{trip.id}/stops/reorder",
        json={"stop_ids": [s1.id]},
        headers=auth_headers()
    )
    assert res.status_code == 400
    assert "complete set" in res.json()["detail"].lower()

    # 3. Foreign / nonexistent stop ID in payload -> 400 Bad Request
    fake_id = str(uuid.uuid4())
    res = client.patch(
        f"/api/v1/trips/{trip.id}/stops/reorder",
        json={"stop_ids": [s1.id, fake_id]},
        headers=auth_headers()
    )
    assert res.status_code == 400


# ============================================================================
# Section 5: Search, Unicode & Query Edge Cases (5.1 to 5.3)
# ============================================================================

def test_5_1_accented_and_unicode_city_search(setup_test_db):
    db = setup_test_db
    cities = [
        City(id=str(uuid.uuid4()), name="São Paulo", country="Brazil", region="South America"),
        City(id=str(uuid.uuid4()), name="München", country="Germany", region="Europe"),
        City(id=str(uuid.uuid4()), name="Tōkyō", country="Japan", region="Asia"),
        City(id=str(uuid.uuid4()), name="Zürich", country="Switzerland", region="Europe"),
        City(id=str(uuid.uuid4()), name="Kraków", country="Poland", region="Europe"),
    ]
    db.add_all(cities)
    db.commit()

    # Test unaccented searches matching accented names
    res = client.get("/api/v1/cities?search=Sao Paulo")
    assert res.status_code == 200
    names = [c["name"] for c in res.json()]
    assert "São Paulo" in names

    res = client.get("/api/v1/cities?search=Munchen")
    assert res.status_code == 200
    names = [c["name"] for c in res.json()]
    assert "München" in names

    res = client.get("/api/v1/cities?search=Zurich")
    assert res.status_code == 200
    names = [c["name"] for c in res.json()]
    assert "Zürich" in names

    res = client.get("/api/v1/cities?search=Tokyo")
    assert res.status_code == 200
    names = [c["name"] for c in res.json()]
    assert "Tōkyō" in names

    res = client.get("/api/v1/cities?search=Krakow")
    assert res.status_code == 200
    names = [c["name"] for c in res.json()]
    assert "Kraków" in names


def test_5_2_special_characters_wildcards_and_emojis_in_search(setup_test_db):
    db = setup_test_db
    c = City(id=str(uuid.uuid4()), name="New York", country="United States", region="North America")
    db.add(c)
    db.commit()

    # Test % wildcard character
    res = client.get("/api/v1/cities?search=%")
    assert res.status_code == 200

    # Test _ wildcard character
    res = client.get("/api/v1/cities?search=_")
    assert res.status_code == 200

    # Test single quote and ampersand
    res = client.get("/api/v1/cities?search=Rome's & Venice")
    assert res.status_code == 200

    # Test emoji query
    res = client.get("/api/v1/cities?search=✈️ Flight To Paris")
    assert res.status_code == 200


def test_5_3_contradictory_filters_handling(setup_test_db):
    db = setup_test_db
    city = City(id=str(uuid.uuid4()), name="Berlin", country="Germany", region="Europe")
    db.add(city)
    db.commit()

    a1 = Activity(id=str(uuid.uuid4()), city_id=city.id, name="Free Walk", estimated_cost=0.0, category="Sightseeing")
    a2 = Activity(id=str(uuid.uuid4()), city_id=city.id, name="Museum Pass", estimated_cost=30.0, category="Culture")
    a3 = Activity(id=str(uuid.uuid4()), city_id=city.id, name="Helicopter Tour", estimated_cost=250.0, category="Adventure")
    db.add_all([a1, a2, a3])
    db.commit()

    # Contradictory filters min_cost=500, max_cost=100 (where min > max)
    res = client.get("/api/v1/activities?min_cost=500&max_cost=100")
    assert res.status_code == 200
    activities = res.json()

    # Either swapped (costs between 100 and 500 -> finds Helicopter Tour) or returns empty without error
    assert isinstance(activities, list)
    for act in activities:
        assert 100.0 <= act["estimated_cost"] <= 500.0
