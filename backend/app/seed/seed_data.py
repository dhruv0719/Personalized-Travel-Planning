import sys
import os
from datetime import date, time, timedelta

# Ensure backend root is on path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from app.db.database import engine, Base, SessionLocal
from app.db.models.profile import Profile
from app.db.models.city import City
from app.db.models.activity import Activity
from app.db.models.trip import Trip
from app.db.models.trip_stop import TripStop
from app.db.models.itinerary_item import ItineraryItem
from app.db.models.expense import TripExpense
from app.db.models.share import TripShare
from app.db.models.community import CommunityPost
from app.core.config import settings


def seed_database():
    print("[INFO] Initializing database schema and seeding data...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Create or ensure Demo User Profile
        demo_user_id = settings.DEV_USER_ID
        existing_user = db.query(Profile).filter(Profile.id == demo_user_id).first()
        if not existing_user:
            demo_user = Profile(
                id=demo_user_id,
                full_name=settings.DEV_USER_NAME,
                email=settings.DEV_USER_EMAIL,
                phone="+1 (555) 234-5678",
                city="San Francisco",
                country="United States",
                avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80"
            )
            db.add(demo_user)
            db.commit()
            print("[SUCCESS] Created Demo User Profile")

        # 2. Seed Cities if empty
        if db.query(City).count() == 0:
            cities_data = [
                {
                    "name": "Paris",
                    "country": "France",
                    "region": "Europe",
                    "description": "The City of Light, famed for romantic boulevards, world-class museums like the Louvre, and iconic architecture.",
                    "image_url": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 85.0,
                    "popularity_score": 98.0
                },
                {
                    "name": "Tokyo",
                    "country": "Japan",
                    "region": "Asia",
                    "description": "A bustling metropolis blending ultra-modern neon skyscrapers with ancient temples and an incomparable culinary scene.",
                    "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 78.0,
                    "popularity_score": 96.0
                },
                {
                    "name": "Goa",
                    "country": "India",
                    "region": "Asia",
                    "description": "Sun-kissed Arabian Sea beaches, vibrant night markets, Portuguese colonial heritage, and fresh coastal seafood.",
                    "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 35.0,
                    "popularity_score": 92.0
                },
                {
                    "name": "Rome",
                    "country": "Italy",
                    "region": "Europe",
                    "description": "Ancient capital of emperors and gladiators, featuring the Colosseum, Vatican City, and legendary pasta.",
                    "image_url": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 72.0,
                    "popularity_score": 95.0
                },
                {
                    "name": "Bali",
                    "country": "Indonesia",
                    "region": "Asia",
                    "description": "Tropical paradise known for forested volcanic mountains, iconic rice paddies, beaches, and coral reefs.",
                    "image_url": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 40.0,
                    "popularity_score": 94.0
                },
                {
                    "name": "New York",
                    "country": "United States",
                    "region": "North America",
                    "description": "The city that never sleeps: Broadway theaters, Central Park, Manhattan skyline, and global culinary hotspots.",
                    "image_url": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 92.0,
                    "popularity_score": 97.0
                },
                {
                    "name": "Barcelona",
                    "country": "Spain",
                    "region": "Europe",
                    "description": "Cosmopolitan Mediterranean city famous for Gaudí architecture, Gothic quarters, and lively tapas culture.",
                    "image_url": "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 68.0,
                    "popularity_score": 91.0
                },
                {
                    "name": "Dubai",
                    "country": "United Arab Emirates",
                    "region": "Middle East",
                    "description": "Futuristic skyline with Burj Khalifa, opulent desert safaris, luxury shopping malls, and man-made islands.",
                    "image_url": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 88.0,
                    "popularity_score": 93.0
                },
                {
                    "name": "London",
                    "country": "United Kingdom",
                    "region": "Europe",
                    "description": "Historic global metropolis with Buckingham Palace, West End theater, iconic red buses, and vibrant cultural boroughs.",
                    "image_url": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 86.0,
                    "popularity_score": 96.0
                },
                {
                    "name": "Ahmedabad",
                    "country": "India",
                    "region": "Asia",
                    "description": "India's first UNESCO World Heritage City, famous for intricate stepwells, Gandhi Ashram, and rich textiles.",
                    "image_url": "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=800&auto=format&fit=crop&q=80",
                    "cost_index": 30.0,
                    "popularity_score": 85.0
                }
            ]

            created_cities = {}
            for c_data in cities_data:
                city = City(**c_data)
                db.add(city)
                db.flush()
                created_cities[city.name] = city.id

            db.commit()
            print(f"[SUCCESS] Seeded {len(cities_data)} Cities")

            # 3. Seed Activities for each city
            activities_data = [
                # Paris
                {"city": "Paris", "name": "Eiffel Tower Summit & Champagne", "category": "Sightseeing", "estimated_cost": 45.0, "duration_minutes": 150, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=800&auto=format&fit=crop&q=80", "description": "Ride the glass elevator to the summit of the Eiffel Tower for panoramic 360-degree views of Paris."},
                {"city": "Paris", "name": "Louvre Museum Guided Masterpieces Tour", "category": "Culture", "estimated_cost": 65.0, "duration_minutes": 180, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1565099824688-e93eb20fe622?w=800&auto=format&fit=crop&q=80", "description": "Skip-the-line guided access to the Mona Lisa, Venus de Milo, and Winged Victory."},
                {"city": "Paris", "name": "Seine River Evening Dinner Cruise", "category": "Food", "estimated_cost": 95.0, "duration_minutes": 120, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&auto=format&fit=crop&q=80", "description": "Gourmet 3-course French dining while floating past illuminated Parisian monuments."},
                {"city": "Paris", "name": "Montmartre Artisan Pastry Walk", "category": "Food", "estimated_cost": 38.0, "duration_minutes": 120, "popularity_score": 90.0, "image_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80", "description": "Tasting warm croissants, macarons, and artisanal chocolates through cobblestone alleys."},

                # Tokyo
                {"city": "Tokyo", "name": "Shinjuku Robot & Neon Night Tour", "category": "Entertainment", "estimated_cost": 55.0, "duration_minutes": 180, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80", "description": "Explore the cyberpunk alleyways of Kabukicho and Golden Gai with a local guide."},
                {"city": "Tokyo", "name": "Tsukiji Outer Market Sushi Masterclass", "category": "Food", "estimated_cost": 85.0, "duration_minutes": 150, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80", "description": "Learn authentic nigiri and maki rolling from veteran sushi chefs using morning fresh catch."},
                {"city": "Tokyo", "name": "teamLab Planets Immersive Digital Art", "category": "Culture", "estimated_cost": 40.0, "duration_minutes": 120, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80", "description": "Walk through body-immersive water and light installations in Toyosu."},

                # Goa
                {"city": "Goa", "name": "Anjuna Coastal Parasailing & Jet Ski", "category": "Adventure", "estimated_cost": 30.0, "duration_minutes": 90, "popularity_score": 93.0, "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&auto=format&fit=crop&q=80", "description": "Fly high over turquoise waves with high-adrenaline watersport package."},
                {"city": "Goa", "name": "Old Goa Portuguese Churches & Spice Plantation", "category": "Culture", "estimated_cost": 20.0, "duration_minutes": 240, "popularity_score": 89.0, "image_url": "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=800&auto=format&fit=crop&q=80", "description": "Visit Basilica of Bom Jesus, Se Cathedral, followed by authentic Goan buffet at spice farm."},
                {"city": "Goa", "name": "Palolem Sunset Kayaking & Dolphin Spotting", "category": "Nature", "estimated_cost": 18.0, "duration_minutes": 120, "popularity_score": 91.0, "image_url": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&auto=format&fit=crop&q=80", "description": "Peaceful sunset paddling around rocky coves with friendly dolphins."},

                # Rome
                {"city": "Rome", "name": "Colosseum Arena Floor & Ancient Roman Forum", "category": "Sightseeing", "estimated_cost": 50.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop&q=80", "description": "Walk where gladiators fought with privileged gladiators' gate arena access."},
                {"city": "Rome", "name": "Trastevere Authentic Roman Street Food Tour", "category": "Food", "estimated_cost": 45.0, "duration_minutes": 150, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1533777857889-4be7c70e33f7?w=800&auto=format&fit=crop&q=80", "description": "Sample suppli, crispy Roman pizza, authentic carbonara, and artisanal gelato."},

                # Bali
                {"city": "Bali", "name": "Mount Batur Sunrise Volcano Trek", "category": "Adventure", "estimated_cost": 42.0, "duration_minutes": 360, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=80", "description": "Hike under the stars to watch dawn break over volcanic caldera and Lake Batur."},
                {"city": "Bali", "name": "Ubud Rice Terrace Jungle Swing & Waterfall", "category": "Nature", "estimated_cost": 28.0, "duration_minutes": 200, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&auto=format&fit=crop&q=80", "description": "Soar over emerald rice paddies and swim in secluded jungle waterfalls."},

                # Barcelona
                {"city": "Barcelona", "name": "Sagrada Família Fast-Track & Towers Tour", "category": "Culture", "estimated_cost": 48.0, "duration_minutes": 120, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop&q=80", "description": "Experience Gaudí's masterpiece basilica and climb the Nativity tower."},
                {"city": "Barcelona", "name": "Park Güell Sunset Architectural Tour", "category": "Sightseeing", "estimated_cost": 25.0, "duration_minutes": 120, "popularity_score": 93.0, "image_url": "https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?w=800&auto=format&fit=crop&q=80", "description": "Wander colorful mosaic salamanders and serpentine benches with city vistas."},
            ]

            for act in activities_data:
                city_id = created_cities.get(act["city"])
                if city_id:
                    activity = Activity(
                        city_id=city_id,
                        name=act["name"],
                        category=act["category"],
                        estimated_cost=act["estimated_cost"],
                        duration_minutes=act["duration_minutes"],
                        popularity_score=act["popularity_score"],
                        image_url=act["image_url"],
                        description=act["description"]
                    )
                    db.add(activity)

            db.commit()
            print(f"[SUCCESS] Seeded {len(activities_data)} Activities")

        # 4. Seed Demo Trip if none exists for demo user
        if db.query(Trip).filter(Trip.user_id == demo_user_id).count() == 0:
            paris_city = db.query(City).filter(City.name == "Paris").first()
            rome_city = db.query(City).filter(City.name == "Rome").first()

            today = date.today()
            start_trip_date = today + timedelta(days=14)
            end_trip_date = today + timedelta(days=21)

            demo_trip = Trip(
                user_id=demo_user_id,
                name="Grand European Highlights: Paris & Rome",
                description="A curated 7-day adventure exploring art, architecture, and culinary treasures in Paris and Rome.",
                cover_image_url="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
                start_date=start_trip_date,
                end_date=end_trip_date,
                status="upcoming",
                is_public=True
            )
            db.add(demo_trip)
            db.flush()

            # Add Stop 1: Paris
            stop1 = TripStop(
                trip_id=demo_trip.id,
                city_id=paris_city.id if paris_city else "city-1",
                arrival_date=start_trip_date,
                departure_date=start_trip_date + timedelta(days=3),
                order_index=1,
                budget=850.0,
                notes="Staying at Le Marais boutique hotel"
            )
            db.add(stop1)
            db.flush()

            # Add Stop 2: Rome
            stop2 = TripStop(
                trip_id=demo_trip.id,
                city_id=rome_city.id if rome_city else "city-2",
                arrival_date=start_trip_date + timedelta(days=4),
                departure_date=end_trip_date,
                order_index=2,
                budget=700.0,
                notes="Flight from CDG to FCO, staying near Pantheon"
            )
            db.add(stop2)
            db.flush()

            # Add Itinerary Items for Paris
            db.add(ItineraryItem(
                trip_stop_id=stop1.id,
                item_type="activity",
                title="Eiffel Tower Summit & Champagne",
                description="Ascend the Eiffel Tower during sunset.",
                date=start_trip_date,
                start_time=time(17, 30),
                end_time=time(20, 0),
                estimated_cost=45.0,
                order_index=1
            ))
            db.add(ItineraryItem(
                trip_stop_id=stop1.id,
                item_type="activity",
                title="Louvre Museum Guided Tour",
                description="Explore Mona Lisa and classic French art.",
                date=start_trip_date + timedelta(days=1),
                start_time=time(10, 0),
                end_time=time(13, 0),
                estimated_cost=65.0,
                order_index=1
            ))

            # Add Itinerary Items for Rome
            db.add(ItineraryItem(
                trip_stop_id=stop2.id,
                item_type="activity",
                title="Colosseum Arena Floor & Roman Forum",
                description="Morning guided tour through ancient ruins.",
                date=start_trip_date + timedelta(days=4),
                start_time=time(9, 30),
                end_time=time(12, 30),
                estimated_cost=50.0,
                order_index=1
            ))

            # Add Expenses
            db.add(TripExpense(
                trip_id=demo_trip.id,
                category="accommodation",
                description="Paris 3-night hotel reservation",
                amount=450.0,
                expense_date=start_trip_date
            ))
            db.add(TripExpense(
                trip_id=demo_trip.id,
                category="transport",
                description="Flight Paris to Rome",
                amount=120.0,
                expense_date=start_trip_date + timedelta(days=4)
            ))

            # Add Share Link
            db.add(TripShare(
                trip_id=demo_trip.id,
                share_token="europe-demo-trip-2026",
                is_active=True
            ))

            # Add Community Post
            db.add(CommunityPost(
                user_id=demo_user_id,
                trip_id=demo_trip.id,
                title="Secret vantage points for sunset in Montmartre and Trastevere",
                content="Here are my top hidden spots away from heavy crowds when you visit Paris and Rome. Grab fresh pastries from local boulangeries and head up to Square Marcel Bleustein Blanchet for uninterrupted Eiffel Tower panoramas!",
                image_url="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
                likes_count=42
            ))

            db.commit()
            print("[SUCCESS] Seeded Sample Multi-City Demo Trip and Community Post")

        print("[COMPLETE] Database initialization and seeding successful!")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
