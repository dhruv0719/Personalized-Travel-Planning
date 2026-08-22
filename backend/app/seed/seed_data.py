import sys
import os
import subprocess
import uuid
from datetime import date, time, timedelta

# Ensure backend root is on path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Auto-detect .venv site-packages if running with system/global python
venv_dir = os.path.join(backend_dir, ".venv")
venv_site_packages = os.path.join(venv_dir, "Lib", "site-packages")
if os.path.exists(venv_site_packages) and venv_site_packages not in sys.path:
    sys.path.insert(0, venv_site_packages)

try:
    from sqlalchemy import create_engine
except ImportError:
    venv_python = os.path.join(venv_dir, "Scripts", "python.exe")
    if os.path.exists(venv_python) and sys.executable != venv_python:
        sys.exit(subprocess.call([venv_python] + sys.argv))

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
    print("[INFO] Initializing database schema and seeding rich travel catalog...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Create or ensure Demo User Profile & Traveler personas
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

        # 2. Large Scale Seed Cities Catalog (70+ Global & Indian Destinations)
        cities_data = [
            # --- INDIA DESTINATIONS ---
            {
                "name": "Ahmedabad",
                "country": "India",
                "region": "Gujarat",
                "description": "India's first UNESCO World Heritage City: intricate Adalaj Stepwell, tranquil Sabarmati Ashram, and vibrant night food markets at Manek Chowk.",
                "image_url": "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=800&auto=format&fit=crop&q=80",
                "cost_index": 30.0,
                "popularity_score": 92.0
            },
            {
                "name": "Rann of Kutch",
                "country": "India",
                "region": "Gujarat",
                "description": "The Great White Salt Desert: surreal moonlit salt flats, vibrant Rann Utsav cultural tent city, handicraft villages of Bhuj, and Kala Dungar panoramic vista.",
                "image_url": "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800&auto=format&fit=crop&q=80",
                "cost_index": 38.0,
                "popularity_score": 97.0
            },
            {
                "name": "Gir National Park",
                "country": "India",
                "region": "Gujarat",
                "description": "The sole sanctuary of the magnificent Asiatic Lion in the world: thrilling open 4x4 jungle jeep safaris across teak forests.",
                "image_url": "https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=800&auto=format&fit=crop&q=80",
                "cost_index": 42.0,
                "popularity_score": 95.0
            },
            {
                "name": "Statue of Unity",
                "country": "India",
                "region": "Gujarat",
                "description": "The world's tallest monument (182m) on the Narmada River: high-speed viewing gallery, Valley of Flowers, and laser light sound show.",
                "image_url": "https://images.unsplash.com/photo-1627894483216-2138af692e32?w=800&auto=format&fit=crop&q=80",
                "cost_index": 34.0,
                "popularity_score": 96.0
            },
            {
                "name": "Somnath & Dwarka",
                "country": "India",
                "region": "Gujarat",
                "description": "Sacred coastal pilgrimage circuit: the eternal Somnath Jyotirlinga temple by the Arabian Sea and historic Dwarkadhish temple kingdom.",
                "image_url": "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=800&auto=format&fit=crop&q=80",
                "cost_index": 28.0,
                "popularity_score": 93.0
            },
            {
                "name": "Jaipur",
                "country": "India",
                "region": "Rajasthan",
                "description": "The Pink City of Rajasthan, renowned for Hawa Mahal, majestic Amber Fort, royal palaces, and vibrant bazaars.",
                "image_url": "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&auto=format&fit=crop&q=80",
                "cost_index": 35.0,
                "popularity_score": 96.0
            },
            {
                "name": "Udaipur",
                "country": "India",
                "region": "Rajasthan",
                "description": "The City of Lakes: floating Lake Palace, royal City Palace on Lake Pichola, and romantic sunset boat cruises.",
                "image_url": "https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?w=800&auto=format&fit=crop&q=80",
                "cost_index": 40.0,
                "popularity_score": 95.0
            },
            {
                "name": "Jaisalmer",
                "country": "India",
                "region": "Rajasthan",
                "description": "The Golden City: live sandstone fort, Thar Desert camel safaris at Sam Dunes, and royal havelis.",
                "image_url": "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&auto=format&fit=crop&q=80",
                "cost_index": 36.0,
                "popularity_score": 94.0
            },
            {
                "name": "Jodhpur",
                "country": "India",
                "region": "Rajasthan",
                "description": "The Blue City: imposing Mehrangarh Fort rising 400 feet above the indigo-painted houses, Umaid Bhawan Palace, and zip-lining.",
                "image_url": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&auto=format&fit=crop&q=80",
                "cost_index": 34.0,
                "popularity_score": 93.0
            },
            {
                "name": "Kerala",
                "country": "India",
                "region": "Kerala",
                "description": "God's Own Country: serene Alleppey backwater houseboats, lush Munnar tea estates, and tranquil Arabian coastlines.",
                "image_url": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&auto=format&fit=crop&q=80",
                "cost_index": 38.0,
                "popularity_score": 95.0
            },
            {
                "name": "Munnar",
                "country": "India",
                "region": "Kerala",
                "description": "Idyllic hill station nestled in the Western Ghats: endless carpet of emerald green tea plantations, misty peaks, and spice gardens.",
                "image_url": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800&auto=format&fit=crop&q=80",
                "cost_index": 32.0,
                "popularity_score": 94.0
            },
            {
                "name": "Ladakh",
                "country": "India",
                "region": "Ladakh",
                "description": "High-altitude Himalayan wonderland with crystal Pangong Tso lake, dramatic Khardung La pass, and ancient Buddhist monasteries.",
                "image_url": "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=800&auto=format&fit=crop&q=80",
                "cost_index": 45.0,
                "popularity_score": 97.0
            },
            {
                "name": "Srinagar & Gulmarg",
                "country": "India",
                "region": "Kashmir",
                "description": "Paradise on Earth: Dal Lake shikara rides, staying on ornate cedar houseboats, Mughal gardens, and world-class Gulmarg ski slopes.",
                "image_url": "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800&auto=format&fit=crop&q=80",
                "cost_index": 42.0,
                "popularity_score": 96.0
            },
            {
                "name": "Agra",
                "country": "India",
                "region": "Uttar Pradesh",
                "description": "Home to the world wonder Taj Mahal, Agra Fort, and grand Mughal architectural marvels along the Yamuna river.",
                "image_url": "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&auto=format&fit=crop&q=80",
                "cost_index": 32.0,
                "popularity_score": 98.0
            },
            {
                "name": "Varanasi",
                "country": "India",
                "region": "Uttar Pradesh",
                "description": "Spiritual capital of India along the sacred Ganges river, famous for mesmerizing evening Ganga Aarti and heritage ghats.",
                "image_url": "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&auto=format&fit=crop&q=80",
                "cost_index": 28.0,
                "popularity_score": 94.0
            },
            {
                "name": "Goa",
                "country": "India",
                "region": "Goa",
                "description": "Sun-kissed Arabian Sea beaches, vibrant night markets, Portuguese colonial heritage, and fresh coastal seafood.",
                "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&auto=format&fit=crop&q=80",
                "cost_index": 35.0,
                "popularity_score": 93.0
            },
            {
                "name": "Manali",
                "country": "India",
                "region": "Himachal Pradesh",
                "description": "Himalayan resort town in Himachal Pradesh featuring snow-capped Rohtang Pass, Solang Valley paragliding, and pine forests.",
                "image_url": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&auto=format&fit=crop&q=80",
                "cost_index": 34.0,
                "popularity_score": 92.0
            },
            {
                "name": "Shimla",
                "country": "India",
                "region": "Himachal Pradesh",
                "description": "The colonial summer capital: scenic Mall Road, Christ Church, pine-covered Jakhoo hill, and Kalka-Shimla toy train.",
                "image_url": "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=800&auto=format&fit=crop&q=80",
                "cost_index": 32.0,
                "popularity_score": 91.0
            },
            {
                "name": "Mumbai",
                "country": "India",
                "region": "Maharashtra",
                "description": "The City of Dreams: iconic Gateway of India, Marine Drive sunset promenade, Bollywood glamour, and historic Victoria Terminus.",
                "image_url": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&auto=format&fit=crop&q=80",
                "cost_index": 50.0,
                "popularity_score": 94.0
            },
            {
                "name": "Delhi",
                "country": "India",
                "region": "Delhi NCR",
                "description": "Heart of India: Qutub Minar, Red Fort, Humayun's Tomb, and legendary street delicacies in Chandni Chowk.",
                "image_url": "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&auto=format&fit=crop&q=80",
                "cost_index": 36.0,
                "popularity_score": 95.0
            },
            {
                "name": "Rishikesh",
                "country": "India",
                "region": "Uttarakhand",
                "description": "Yoga capital of the world on the emerald Ganges: river rafting, cliff jumping, Beatles Ashram, and Himalayan meditation.",
                "image_url": "https://images.unsplash.com/photo-1600100397608-f010e421e4a4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 30.0,
                "popularity_score": 93.0
            },
            {
                "name": "Amritsar",
                "country": "India",
                "region": "Punjab",
                "description": "Spiritual seat of Sikhism: the gleaming Golden Temple, Wagah Border beating retreat ceremony, and Kulcha cuisine.",
                "image_url": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80",
                "cost_index": 26.0,
                "popularity_score": 92.0
            },
            {
                "name": "Darjeeling",
                "country": "India",
                "region": "West Bengal",
                "description": "Queen of the Hills: Kanchenjunga sunrise from Tiger Hill, heritage Himalayan toy train, and aromatic tea gardens.",
                "image_url": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&auto=format&fit=crop&q=80",
                "cost_index": 32.0,
                "popularity_score": 91.0
            },
            {
                "name": "Hampi",
                "country": "India",
                "region": "Karnataka",
                "description": "UNESCO boulder wonderland of the Vijayanagara Empire: stone chariot, monolithic temples, and Tungabhadra river sunsets.",
                "image_url": "https://images.unsplash.com/photo-1600100397608-f010e421e4a4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 28.0,
                "popularity_score": 91.0
            },
            {
                "name": "Mysore & Coorg",
                "country": "India",
                "region": "Karnataka",
                "description": "The Scotland of India: opulent Mysore Palace illuminated by 100,000 bulbs, lush Coorg coffee plantations, and Abbey falls.",
                "image_url": "https://images.unsplash.com/photo-1600100397608-f010e421e4a4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 30.0,
                "popularity_score": 92.0
            },
            {
                "name": "Pondicherry",
                "country": "India",
                "region": "Puducherry",
                "description": "French Riviera of the East: yellow colonial French quarter villas, promenade beach, Auroville spiritual dome, and beach cafes.",
                "image_url": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&auto=format&fit=crop&q=80",
                "cost_index": 32.0,
                "popularity_score": 91.0
            },
            {
                "name": "Shillong & Meghalaya",
                "country": "India",
                "region": "Meghalaya",
                "description": "Abode of Clouds: living root bridges of Cherrapunji, crystal Umngot river in Dawki, and roaring Nohkalikai falls.",
                "image_url": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800&auto=format&fit=crop&q=80",
                "cost_index": 33.0,
                "popularity_score": 93.0
            },

            # --- EUROPE DESTINATIONS ---
            {
                "name": "Paris",
                "country": "France",
                "region": "Europe",
                "description": "The City of Light, famed for romantic boulevards, world-class museums like the Louvre, and iconic architecture.",
                "image_url": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
                "cost_index": 85.0,
                "popularity_score": 99.0
            },
            {
                "name": "Nice & French Riviera",
                "country": "France",
                "region": "Europe",
                "description": "Azure waters along the Promenade des Anglais, luxury yachts in Cannes & Monaco, and sun-drenched Mediterranean beaches.",
                "image_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&auto=format&fit=crop&q=80",
                "cost_index": 82.0,
                "popularity_score": 96.0
            },
            {
                "name": "Lyon",
                "country": "France",
                "region": "Europe",
                "description": "Gastronomic capital of France with UNESCO Renaissance Old Town (Vieux Lyon), secret traboule passageways, and gourmet bouchons.",
                "image_url": "https://images.unsplash.com/photo-1524397031866-50854483a992?w=800&auto=format&fit=crop&q=80",
                "cost_index": 70.0,
                "popularity_score": 94.0
            },
            {
                "name": "Rome",
                "country": "Italy",
                "region": "Europe",
                "description": "Ancient capital of emperors and gladiators, featuring the Colosseum, Vatican City, and legendary pasta.",
                "image_url": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop&q=80",
                "cost_index": 72.0,
                "popularity_score": 97.0
            },
            {
                "name": "Venice",
                "country": "Italy",
                "region": "Europe",
                "description": "The floating city of romantic canals, iconic black gondolas, St. Mark's Basilica, Doge's Palace, and Rialto Bridge.",
                "image_url": "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?w=800&auto=format&fit=crop&q=80",
                "cost_index": 80.0,
                "popularity_score": 97.0
            },
            {
                "name": "Florence",
                "country": "Italy",
                "region": "Europe",
                "description": "Cradle of the Renaissance: Florence Duomo, Michelangelo's David at Accademia, and Ponte Vecchio over River Arno.",
                "image_url": "https://images.unsplash.com/photo-1543429776-2782fc8e1acd?w=800&auto=format&fit=crop&q=80",
                "cost_index": 72.0,
                "popularity_score": 95.0
            },
            {
                "name": "Milan & Lake Como",
                "country": "Italy",
                "region": "Europe",
                "description": "Global fashion capital: grand gothic Duomo di Milano, Galleria Vittorio Emanuele II, and breathtaking Lake Como villas.",
                "image_url": "https://images.unsplash.com/photo-1513581166391-887a96ddeafd?w=800&auto=format&fit=crop&q=80",
                "cost_index": 78.0,
                "popularity_score": 96.0
            },
            {
                "name": "Amalfi Coast & Capri",
                "country": "Italy",
                "region": "Europe",
                "description": "Dramatic cliffside villages like Positano, pastel houses tumbling into the Tyrrhenian Sea, and luxury boat tours around Capri.",
                "image_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&auto=format&fit=crop&q=80",
                "cost_index": 85.0,
                "popularity_score": 98.0
            },
            {
                "name": "Swiss Alps",
                "country": "Switzerland",
                "region": "Europe",
                "description": "Pristine snow-capped mountain peaks, Zermatt Matterhorn views, luxury ski chalets, and scenic Alpine trains.",
                "image_url": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800&auto=format&fit=crop&q=80",
                "cost_index": 95.0,
                "popularity_score": 98.0
            },
            {
                "name": "Zurich & Lucerne",
                "country": "Switzerland",
                "region": "Europe",
                "description": "Pristine Lake Lucerne, Mount Pilatus cogwheel railway, historic wooden Chapel Bridge, and Swiss chocolate boutiques.",
                "image_url": "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=800&auto=format&fit=crop&q=80",
                "cost_index": 92.0,
                "popularity_score": 96.0
            },
            {
                "name": "Santorini",
                "country": "Greece",
                "region": "Europe",
                "description": "Whitewashed cliffside villages, cobalt blue domes, panoramic Aegean sea sunsets, and volcanic black sand beaches.",
                "image_url": "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&auto=format&fit=crop&q=80",
                "cost_index": 80.0,
                "popularity_score": 97.0
            },
            {
                "name": "Athens & Acropolis",
                "country": "Greece",
                "region": "Europe",
                "description": "Birthplace of democracy: hilltop Parthenon temple, Plaka heritage tavernas, and ancient Agora ruins.",
                "image_url": "https://images.unsplash.com/photo-1555993539-1732b0258235?w=800&auto=format&fit=crop&q=80",
                "cost_index": 62.0,
                "popularity_score": 96.0
            },
            {
                "name": "Barcelona",
                "country": "Spain",
                "region": "Europe",
                "description": "Mediterranean vibe with Gaudí's Sagrada Família, Park Güell, vibrant tapas bars, and Gothic Quarter streets.",
                "image_url": "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop&q=80",
                "cost_index": 68.0,
                "popularity_score": 96.0
            },
            {
                "name": "Madrid",
                "country": "Spain",
                "region": "Europe",
                "description": "Royal capital featuring Prado Museum masterpieces, Royal Palace, lively tapas alleys of La Latina, and Retiro Park.",
                "image_url": "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 66.0,
                "popularity_score": 94.0
            },
            {
                "name": "Seville & Andalusia",
                "country": "Spain",
                "region": "Europe",
                "description": "Heart of passionate Flamenco: stunning Moorish Alcázar palace, Plaza de España, and orange blossom scented plazas.",
                "image_url": "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&auto=format&fit=crop&q=80",
                "cost_index": 60.0,
                "popularity_score": 95.0
            },
            {
                "name": "London",
                "country": "United Kingdom",
                "region": "Europe",
                "description": "Global metropolis featuring Big Ben, Tower Bridge, West End theater district, and royal Buckingham Palace.",
                "image_url": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop&q=80",
                "cost_index": 88.0,
                "popularity_score": 98.0
            },
            {
                "name": "Edinburgh",
                "country": "United Kingdom",
                "region": "Europe",
                "description": "Scotland's majestic capital: volcanic Edinburgh Castle, Royal Mile cobblestones, Arthur's Seat hike, and ghost history.",
                "image_url": "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=800&auto=format&fit=crop&q=80",
                "cost_index": 76.0,
                "popularity_score": 96.0
            },
            {
                "name": "Amsterdam",
                "country": "Netherlands",
                "region": "Europe",
                "description": "Iconic canal rings, Van Gogh museum, historic gabled houses, and relaxed cycling culture.",
                "image_url": "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 76.0,
                "popularity_score": 95.0
            },
            {
                "name": "Berlin",
                "country": "Germany",
                "region": "Europe",
                "description": "Vibrant epicenter of art, history, and nightlife: Brandenburg Gate, Berlin Wall East Side Gallery, and Museum Island.",
                "image_url": "https://images.unsplash.com/photo-1560969184-10fe8719e047?w=800&auto=format&fit=crop&q=80",
                "cost_index": 68.0,
                "popularity_score": 95.0
            },
            {
                "name": "Munich",
                "country": "Germany",
                "region": "Europe",
                "description": "Heart of Bavaria: Neuschwanstein fairy-tale castle gateway, Marienplatz Glockenspiel, and traditional beer gardens.",
                "image_url": "https://images.unsplash.com/photo-1595867818082-083862f3d630?w=800&auto=format&fit=crop&q=80",
                "cost_index": 72.0,
                "popularity_score": 94.0
            },
            {
                "name": "Lisbon & Porto",
                "country": "Portugal",
                "region": "Europe",
                "description": "Sunlit coastal hills, vintage yellow trams, Belém tower, pastel de nata pastries, and Douro valley port wine.",
                "image_url": "https://images.unsplash.com/photo-1509822929063-6b6cfc9b42f2?w=800&auto=format&fit=crop&q=80",
                "cost_index": 58.0,
                "popularity_score": 96.0
            },
            {
                "name": "Prague",
                "country": "Czech Republic",
                "region": "Europe",
                "description": "City of a Hundred Spires: fairy-tale Charles Bridge, Prague Castle, and medieval astronomical clock.",
                "image_url": "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&auto=format&fit=crop&q=80",
                "cost_index": 54.0,
                "popularity_score": 93.0
            },
            {
                "name": "Vienna",
                "country": "Austria",
                "region": "Europe",
                "description": "Imperial capital of classical music: grand Schönbrunn Palace, historic coffeehouses, and St. Stephen's Cathedral.",
                "image_url": "https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=800&auto=format&fit=crop&q=80",
                "cost_index": 70.0,
                "popularity_score": 94.0
            },
            {
                "name": "Reykjavik",
                "country": "Iceland",
                "region": "Europe",
                "description": "Land of Fire & Ice: Northern Lights aurora, Blue Lagoon geothermal spa, Golden Circle geysers, and roaring waterfalls.",
                "image_url": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800&auto=format&fit=crop&q=80",
                "cost_index": 92.0,
                "popularity_score": 96.0
            },
            {
                "name": "Oslo & Bergen",
                "country": "Norway",
                "region": "Europe",
                "description": "Majestic Norwegian fjords, Bryggen UNESCO timber wharves, Flåm scenic railway, and midnight sun nature.",
                "image_url": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80",
                "cost_index": 90.0,
                "popularity_score": 95.0
            },

            # --- ASIA DESTINATIONS ---
            {
                "name": "Tokyo",
                "country": "Japan",
                "region": "Asia",
                "description": "A bustling metropolis blending ultra-modern neon skyscrapers with ancient temples and an incomparable culinary scene.",
                "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80",
                "cost_index": 78.0,
                "popularity_score": 98.0
            },
            {
                "name": "Kyoto",
                "country": "Japan",
                "region": "Asia",
                "description": "Cultural heart of Japan with Fushimi Inari torii gates, Arashiyama bamboo grove, and peaceful zen rock gardens.",
                "image_url": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80",
                "cost_index": 74.0,
                "popularity_score": 97.0
            },
            {
                "name": "Osaka & Nara",
                "country": "Japan",
                "region": "Asia",
                "description": "Japan's food kitchen: Dotonbori neon street food alleys, majestic Osaka Castle, and friendly bowing deer of Nara Park.",
                "image_url": "https://images.unsplash.com/photo-1590253287710-72b75752a705?w=800&auto=format&fit=crop&q=80",
                "cost_index": 72.0,
                "popularity_score": 96.0
            },
            {
                "name": "Bali",
                "country": "Indonesia",
                "region": "Asia",
                "description": "Tropical paradise known for forested volcanic mountains, iconic rice paddies, beaches, and coral reefs.",
                "image_url": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 40.0,
                "popularity_score": 96.0
            },
            {
                "name": "Ubud & Nusa Penida",
                "country": "Indonesia",
                "region": "Asia",
                "description": "Cultural jungle sanctuary of monkey forests, Tegallalang rice terraces, and dramatic T-Rex coastal cliffs at Kelingking Beach.",
                "image_url": "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&auto=format&fit=crop&q=80",
                "cost_index": 38.0,
                "popularity_score": 95.0
            },
            {
                "name": "Singapore",
                "country": "Singapore",
                "region": "Asia",
                "description": "Garden city state featuring futuristic Gardens by the Bay, Marina Bay Sands SkyPark, and Michelin hawker street food.",
                "image_url": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&auto=format&fit=crop&q=80",
                "cost_index": 82.0,
                "popularity_score": 96.0
            },
            {
                "name": "Bangkok",
                "country": "Thailand",
                "region": "Asia",
                "description": "Vibrant street life, ornate Grand Palace and Wat Arun temples, Chao Phraya river boats, and world-class street food.",
                "image_url": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800&auto=format&fit=crop&q=80",
                "cost_index": 42.0,
                "popularity_score": 95.0
            },
            {
                "name": "Phuket",
                "country": "Thailand",
                "region": "Asia",
                "description": "Thailand's largest tropical island: Phi Phi islands speedboat, emerald Phang Nga Bay limestone karsts, and white beaches.",
                "image_url": "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=800&auto=format&fit=crop&q=80",
                "cost_index": 45.0,
                "popularity_score": 96.0
            },
            {
                "name": "Chiang Mai",
                "country": "Thailand",
                "region": "Asia",
                "description": "Northern mountain cultural jewel: ethical elephant sanctuaries, Doi Suthep gold temple, and lively night bazaar markets.",
                "image_url": "https://images.unsplash.com/photo-1512553353614-82a7370096dc?w=800&auto=format&fit=crop&q=80",
                "cost_index": 35.0,
                "popularity_score": 94.0
            },
            {
                "name": "Kuala Lumpur",
                "country": "Malaysia",
                "region": "Asia",
                "description": "Twin Petronas Towers, colorful Batu Caves Hindu shrine, vibrant Bukit Bintang shopping, and multicultural street food.",
                "image_url": "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&auto=format&fit=crop&q=80",
                "cost_index": 44.0,
                "popularity_score": 93.0
            },
            {
                "name": "Seoul",
                "country": "South Korea",
                "region": "Asia",
                "description": "High-tech trendsetter with Gyeongbokgung Palace, futuristic Dongdaemun Design Plaza, K-pop culture, and night markets.",
                "image_url": "https://images.unsplash.com/photo-1538485399081-7191377e8241?w=800&auto=format&fit=crop&q=80",
                "cost_index": 65.0,
                "popularity_score": 94.0
            },
            {
                "name": "Busan & Jeju Island",
                "country": "South Korea",
                "region": "Asia",
                "description": "Coastal Haeundae beach, vibrant Jagalchi fish market, Gamcheon Culture Village, and volcanic crater hiking on Jeju Island.",
                "image_url": "https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=800&auto=format&fit=crop&q=80",
                "cost_index": 60.0,
                "popularity_score": 93.0
            },
            {
                "name": "Maldives",
                "country": "Maldives",
                "region": "Asia",
                "description": "Luxury overwater bungalows, crystal turquoise lagoons, world-class coral reef snorkeling, and bioluminescent beaches.",
                "image_url": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&auto=format&fit=crop&q=80",
                "cost_index": 96.0,
                "popularity_score": 98.0
            },
            {
                "name": "Hanoi & Ha Long Bay",
                "country": "Vietnam",
                "region": "Asia",
                "description": "Charming centuries-old architecture, famous egg coffee, and overnight luxury cruises among thousands of limestone karsts.",
                "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80",
                "cost_index": 34.0,
                "popularity_score": 94.0
            },
            {
                "name": "Da Nang & Hoi An",
                "country": "Vietnam",
                "region": "Asia",
                "description": "Famous Golden Hands Bridge on Ba Na Hills, lantern-lit UNESCO ancient river town of Hoi An, and tropical white sand beaches.",
                "image_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&auto=format&fit=crop&q=80",
                "cost_index": 30.0,
                "popularity_score": 95.0
            },

            # --- AMERICAS DESTINATIONS ---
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
                "name": "San Francisco",
                "country": "United States",
                "region": "North America",
                "description": "Golden Gate Bridge, historic cable cars, Fisherman's Wharf, Alcatraz Island, and tech innovation epicenter.",
                "image_url": "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&auto=format&fit=crop&q=80",
                "cost_index": 90.0,
                "popularity_score": 94.0
            },
            {
                "name": "Los Angeles & Las Vegas",
                "country": "United States",
                "region": "North America",
                "description": "Hollywood Walk of Fame, Santa Monica Pier, dazzling Vegas Strip neon, Bellagio fountains, and Grand Canyon day tours.",
                "image_url": "https://images.unsplash.com/photo-1581351721010-8cf859cb14a4?w=800&auto=format&fit=crop&q=80",
                "cost_index": 88.0,
                "popularity_score": 95.0
            },
            {
                "name": "Miami & South Beach",
                "country": "United States",
                "region": "North America",
                "description": "Pastel Art Deco architecture, Ocean Drive nightlife, Wynwood art murals, Biscayne Bay boat cruises, and Latin rhythms.",
                "image_url": "https://images.unsplash.com/photo-1506953823976-52e1fdc0149a?w=800&auto=format&fit=crop&q=80",
                "cost_index": 86.0,
                "popularity_score": 95.0
            },
            {
                "name": "Hawaii",
                "country": "United States",
                "region": "North America",
                "description": "Pacific tropical paradise with dramatic volcanic coastlines, Maui road to Hana, surf breaks, and Polynesian luaus.",
                "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
                "cost_index": 88.0,
                "popularity_score": 96.0
            },
            {
                "name": "Banff & Rocky Mountains",
                "country": "Canada",
                "region": "North America",
                "description": "Canadian Rocky Mountain wonderland: turquoise Lake Louise, Moraine Lake, icefields parkway, and hot springs.",
                "image_url": "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?w=800&auto=format&fit=crop&q=80",
                "cost_index": 82.0,
                "popularity_score": 95.0
            },
            {
                "name": "Vancouver & Whistler",
                "country": "Canada",
                "region": "North America",
                "description": "Pacific coastal rainforests, Stanley Park seawall cycling, Capilano suspension bridge, and world-class Whistler ski resort.",
                "image_url": "https://images.unsplash.com/photo-1559511260-66a65e09b2ee?w=800&auto=format&fit=crop&q=80",
                "cost_index": 80.0,
                "popularity_score": 95.0
            },
            {
                "name": "Rio de Janeiro",
                "country": "Brazil",
                "region": "South America",
                "description": "Marvelous city with Christ the Redeemer atop Corcovado, Sugarloaf Mountain cable car, and vibrant Copacabana beach.",
                "image_url": "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800&auto=format&fit=crop&q=80",
                "cost_index": 52.0,
                "popularity_score": 93.0
            },
            {
                "name": "São Paulo",
                "country": "Brazil",
                "region": "South America",
                "description": "South America's mega-cultural powerhouse: Paulista Avenue, MASP museum, world-class gastronomy, and vibrant street art alleys.",
                "image_url": "https://images.unsplash.com/photo-1543059080-f9b1272213d5?w=800&auto=format&fit=crop&q=80",
                "cost_index": 50.0,
                "popularity_score": 92.0
            },
            {
                "name": "Cusco & Machu Picchu",
                "country": "Peru",
                "region": "South America",
                "description": "Ancient Inca citadel perched in the cloud forest above the Urubamba river, Sacred Valley, and Rainbow Mountain.",
                "image_url": "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800&auto=format&fit=crop&q=80",
                "cost_index": 48.0,
                "popularity_score": 98.0
            },

            # --- MIDDLE EAST & AFRICA ---
            {
                "name": "Dubai",
                "country": "United Arab Emirates",
                "region": "Middle East",
                "description": "Futuristic skyline with Burj Khalifa, opulent desert safaris, luxury shopping malls, and man-made islands.",
                "image_url": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80",
                "cost_index": 88.0,
                "popularity_score": 95.0
            },
            {
                "name": "Abu Dhabi",
                "country": "United Arab Emirates",
                "region": "Middle East",
                "description": "Capital of culture & elegance: breathtaking Sheikh Zayed Grand Mosque, Louvre Abu Dhabi on the water, and Ferrari World.",
                "image_url": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80",
                "cost_index": 84.0,
                "popularity_score": 94.0
            },
            {
                "name": "Cairo",
                "country": "Egypt",
                "region": "Middle East",
                "description": "Ancient civilization capital with the Great Pyramids of Giza, Sphinx, Nile sunset felucca cruises, and historic Khan el-Khalili bazaar.",
                "image_url": "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=800&auto=format&fit=crop&q=80",
                "cost_index": 38.0,
                "popularity_score": 94.0
            },
            {
                "name": "Luxor & Valley of the Kings",
                "country": "Egypt",
                "region": "Middle East",
                "description": "World's greatest open-air museum: Karnak Temple towering columns, King Tutankhamun tomb, and sunrise hot air balloon rides over the Nile.",
                "image_url": "https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=800&auto=format&fit=crop&q=80",
                "cost_index": 36.0,
                "popularity_score": 95.0
            },
            {
                "name": "Istanbul & Cappadocia",
                "country": "Turkey",
                "region": "Middle East",
                "description": "Where East meets West: Hagia Sophia, Blue Mosque, Bosphorus strait sunset cruise, and surreal Cappadocia hot air balloons.",
                "image_url": "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&auto=format&fit=crop&q=80",
                "cost_index": 48.0,
                "popularity_score": 97.0
            },
            {
                "name": "Cape Town",
                "country": "South Africa",
                "region": "Africa",
                "description": "Stunning coastal city overlooked by Table Mountain, Cape of Good Hope, Boulders Beach penguins, and Stellenbosch vineyards.",
                "image_url": "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&auto=format&fit=crop&q=80",
                "cost_index": 50.0,
                "popularity_score": 94.0
            },
            {
                "name": "Marrakech",
                "country": "Morocco",
                "region": "Africa",
                "description": "The Red City: Jemaa el-Fnaa bustling square, ornate Bahia Palace, Jardin Majorelle, and aromatic spice souks.",
                "image_url": "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&auto=format&fit=crop&q=80",
                "cost_index": 44.0,
                "popularity_score": 93.0
            },

            # --- OCEANIA ---
            {
                "name": "Sydney",
                "country": "Australia",
                "region": "Oceania",
                "description": "Harbor icon featuring Sydney Opera House, Harbour Bridge climb, Bondi to Coogee coastal walk, and Manly ferries.",
                "image_url": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop&q=80",
                "cost_index": 84.0,
                "popularity_score": 96.0
            },
            {
                "name": "Queenstown",
                "country": "New Zealand",
                "region": "Oceania",
                "description": "Adventure capital of the world: Lake Wakatipu jet boating, Milford Sound fiord cruise, bungee jumping, and Southern Alps.",
                "image_url": "https://images.unsplash.com/photo-1589802829985-817e51171b92?w=800&auto=format&fit=crop&q=80",
                "cost_index": 78.0,
                "popularity_score": 96.0
            },
            {
                "name": "Auckland & Rotorua",
                "country": "New Zealand",
                "region": "Oceania",
                "description": "City of Sails: Sky Tower views, Waiheke island wine tasting, Rotorua bubbling geothermal geysers, and Hobbiton movie set.",
                "image_url": "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800&auto=format&fit=crop&q=80",
                "cost_index": 80.0,
                "popularity_score": 94.0
            }
        ]

        # Insert or update cities
        created_cities = {}
        for c_data in cities_data:
            existing = db.query(City).filter(City.name == c_data["name"]).first()
            if not existing:
                city = City(**c_data)
                db.add(city)
                db.flush()
                created_cities[city.name] = city.id
            else:
                existing.country = c_data["country"]
                existing.region = c_data["region"]
                existing.description = c_data["description"]
                existing.image_url = c_data["image_url"]
                existing.cost_index = c_data["cost_index"]
                existing.popularity_score = c_data["popularity_score"]
                created_cities[existing.name] = existing.id

        db.commit()
        print(f"[SUCCESS] Synced {len(cities_data)} Cities across India & World")

        # 3. Large-Scale Curated Activities Catalog
        activities_data = [
            # Ahmedabad (Gujarat)
            {"city": "Ahmedabad", "name": "Adalaj Stepwell & Sabarmati Ashram Heritage Tour", "category": "Culture", "estimated_cost": 15.0, "duration_minutes": 180, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=800", "description": "Explore 5-story carved stepwell architecture and Mahatma Gandhi's historic peace sanctuary on the river."},
            {"city": "Ahmedabad", "name": "Manek Chowk Midnight Food Walk & Pols Heritage", "category": "Food", "estimated_cost": 18.0, "duration_minutes": 150, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800", "description": "Taste signature Gwalior Dosa, maska bun, chocolate sandwiches, and explore wooden havelis."},
            {"city": "Ahmedabad", "name": "Sidi Saiyyed Mosque Jali Architecture & Riverfront Walk", "category": "Sightseeing", "estimated_cost": 10.0, "duration_minutes": 120, "popularity_score": 91.0, "image_url": "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=800", "description": "Marvel at the world-famous 'Tree of Life' stone latticework and stroll the Sabarmati riverfront promenade."},
            {"city": "Ahmedabad", "name": "Calico Museum of Textiles Guided Tour", "category": "Culture", "estimated_cost": 20.0, "duration_minutes": 150, "popularity_score": 92.0, "image_url": "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=800", "description": "One of the finest textile museums globally, featuring rare Mughal court garments and bronze artifacts."},

            # Rann of Kutch (Gujarat)
            {"city": "Rann of Kutch", "name": "White Desert Full Moon Camel Safari & Sunset", "category": "Adventure", "estimated_cost": 35.0, "duration_minutes": 240, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800", "description": "Witness the boundless glittering white salt plains glow pink under sunset and white under moonrise."},
            {"city": "Rann of Kutch", "name": "Rann Utsav Cultural Tents & Bhuj Craft Villages", "category": "Culture", "estimated_cost": 45.0, "duration_minutes": 300, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800", "description": "Traditional Kutchi folk music, Rogan art demonstrations, and mirror embroidery masterclasses."},
            {"city": "Rann of Kutch", "name": "Kala Dungar (Black Hill) Panoramic Vista & Dattatreya Temple", "category": "Sightseeing", "estimated_cost": 20.0, "duration_minutes": 180, "popularity_score": 93.0, "image_url": "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800", "description": "The highest point in Kutch offering a jaw-dropping 360-degree horizon view over the great white desert basin."},

            # Gir National Park (Gujarat)
            {"city": "Gir National Park", "name": "Asiatic Lion Open 4x4 Jeep Jungle Safari", "category": "Adventure", "estimated_cost": 50.0, "duration_minutes": 210, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=800", "description": "Deep forest guided safari tracking Asiatic lions, leopards, spotted deer, and rare birds in their wild habitat."},
            {"city": "Gir National Park", "name": "Devalia Safari Park Interpretive Zone", "category": "Sightseeing", "estimated_cost": 25.0, "duration_minutes": 120, "popularity_score": 90.0, "image_url": "https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=800", "description": "Fenced eco-tourism zone guaranteeing close encounters with lions and local wildlife."},

            # Statue of Unity (Gujarat)
            {"city": "Statue of Unity", "name": "Statue of Unity 153m Viewing Gallery & Light Show", "category": "Sightseeing", "estimated_cost": 25.0, "duration_minutes": 240, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1627894483216-2138af692e32?w=800", "description": "High-speed elevator to the chest gallery of the world's tallest statue, Sardar Sarovar Dam, and evening laser mapping."},
            {"city": "Statue of Unity", "name": "Jungle Safari & Valley of Flowers Electric Boat", "category": "Nature", "estimated_cost": 30.0, "duration_minutes": 180, "popularity_score": 92.0, "image_url": "https://images.unsplash.com/photo-1627894483216-2138af692e32?w=800", "description": "Tour 17 species-specific aviaries and ride solar boats across the Narmada backwaters."},

            # Somnath & Dwarka (Gujarat)
            {"city": "Somnath & Dwarka", "name": "Somnath Jyotirlinga Oceanfront Aarti & Sound Show", "category": "Culture", "estimated_cost": 20.0, "duration_minutes": 240, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=800", "description": "Sacred coastal pilgrimage visiting the first of 12 Jyotirlingas, sound & light show, and historic Dwarkadhish temple."},
            {"city": "Somnath & Dwarka", "name": "Bet Dwarka Island Boat Ferry & Scuba Snorkeling", "category": "Adventure", "estimated_cost": 40.0, "duration_minutes": 210, "popularity_score": 93.0, "image_url": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800", "description": "Ferry crossing to ancient Bet Dwarka island with underwater submerged city ruins exploration."},

            # Jaipur (Rajasthan)
            {"city": "Jaipur", "name": "Amber Fort Elephant & Jeep Tour", "category": "Sightseeing", "estimated_cost": 25.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800", "description": "Explore the royal Sheesh Mahal mirror palace and courtyards overlooking Maota Lake."},
            {"city": "Jaipur", "name": "Hawa Mahal & City Palace Royal Walk", "category": "Culture", "estimated_cost": 20.0, "duration_minutes": 150, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800", "description": "Visit the 953-window Palace of Winds and royal family museum with a private heritage guide."},
            {"city": "Jaipur", "name": "Chokhi Dhani Rajasthani Feast & Folk Dance", "category": "Food", "estimated_cost": 30.0, "duration_minutes": 240, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800", "description": "Traditional village experience with authentic Dal Baati Churma, fire performers, and camel rides."},

            # Jodhpur (Rajasthan)
            {"city": "Jodhpur", "name": "Mehrangarh Fort Ramparts & Flying Fox Zip-line", "category": "Adventure", "estimated_cost": 38.0, "duration_minutes": 210, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", "description": "Glide along 6 aerial zip wires above the battlements and lakes of the blue city fortress."},
            {"city": "Jodhpur", "name": "Blue City Navchokiya Alleys & Mirchi Vada Trail", "category": "Food", "estimated_cost": 15.0, "duration_minutes": 150, "popularity_score": 93.0, "image_url": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", "description": "Walk among royal indigo houses and taste famous Jodhpuri mirchi pakoras and mawa kachori."},

            # Srinagar & Gulmarg (Kashmir)
            {"city": "Srinagar & Gulmarg", "name": "Dal Lake Sunset Shikara & Floating Flower Market", "category": "Culture", "estimated_cost": 25.0, "duration_minutes": 150, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800", "description": "Row gently through tranquil waters fringed by Zabarwan mountains and Mughal gardens."},
            {"city": "Srinagar & Gulmarg", "name": "Gulmarg Phase 2 Gondola Cable Car to Kongdoori", "category": "Adventure", "estimated_cost": 45.0, "duration_minutes": 240, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800", "description": "One of the world's highest cable cars rising to 13,780 feet overlooking snowy peaks."},

            # Mysore & Coorg (Karnataka)
            {"city": "Mysore & Coorg", "name": "Mysore Palace Grand Illumination & Chamundi Hill", "category": "Culture", "estimated_cost": 18.0, "duration_minutes": 180, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1600100397608-f010e421e4a4?w=800", "description": "Witness the glowing Indo-Saracenic palace and panoramic views from the sacred Nandi bull hill."},
            {"city": "Mysore & Coorg", "name": "Coorg Arabica Coffee Plantation Trek & Abbey Falls", "category": "Nature", "estimated_cost": 28.0, "duration_minutes": 240, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800", "description": "Walk among fresh coffee berries, pepper vines, and swim under the roaring jungle waterfalls."},

            # Udaipur (Rajasthan)
            {"city": "Udaipur", "name": "City Palace & Lake Pichola Sunset Boat Cruise", "category": "Sightseeing", "estimated_cost": 32.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?w=800", "description": "Tour Rajasthan's largest royal palace complex followed by an exclusive sunset boat to Jag Mandir island."},
            {"city": "Udaipur", "name": "Bagore Ki Haveli Dharohar Dance Performance", "category": "Culture", "estimated_cost": 15.0, "duration_minutes": 90, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?w=800", "description": "Electrifying Rajasthani folk dances, puppet theater, and fire stunts along Gangaur Ghat."},

            # Jaisalmer (Rajasthan)
            {"city": "Jaisalmer", "name": "Thar Desert Sam Sand Dunes Camel Trek & Camp", "category": "Adventure", "estimated_cost": 45.0, "duration_minutes": 360, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800", "description": "Dune bashing, camel ride into the golden sunset, and overnight luxury tent under starry desert skies."},

            # Agra
            {"city": "Agra", "name": "Taj Mahal Sunrise Guided VIP Tour", "category": "Sightseeing", "estimated_cost": 35.0, "duration_minutes": 180, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800", "description": "Witness the white marble monument of love gleaming under golden dawn light with skip-the-line access."},
            {"city": "Agra", "name": "Agra Fort & Mughal Empire Heritage Trail", "category": "Culture", "estimated_cost": 22.0, "duration_minutes": 120, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1585136917196-8575a2bf4785?w=800", "description": "Explore the majestic red sandstone fortress where Emperor Shah Jahan spent his final years."},

            # Kerala
            {"city": "Kerala", "name": "Alleppey Luxury Houseboat Day Cruise", "category": "Nature", "estimated_cost": 65.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800", "description": "Glide through tranquil palm-fringed backwaters with freshly cooked traditional Kerala sadhya feast."},
            {"city": "Kerala", "name": "Munnar Tea Plantations & Eravikulam Safari", "category": "Nature", "estimated_cost": 28.0, "duration_minutes": 240, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800", "description": "Walk among rolling green tea hills and spot the rare Nilgiri Tahr mountain goat."},

            # Ladakh
            {"city": "Ladakh", "name": "Pangong Tso High-Altitude Lake Excursion", "category": "Adventure", "estimated_cost": 75.0, "duration_minutes": 480, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=800", "description": "Drive across Chang La pass to the 14,000-foot azure blue lake spanning India and Tibet."},
            {"city": "Ladakh", "name": "Nubra Valley Double-Humped Camel Safari", "category": "Adventure", "estimated_cost": 45.0, "duration_minutes": 240, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=800", "description": "Ride Bactrian camels over the sand dunes of Hunder against snow-capped peaks."},

            # Varanasi
            {"city": "Varanasi", "name": "Ganges Sunrise Boat Ride & Subah-e-Banaras", "category": "Culture", "estimated_cost": 18.0, "duration_minutes": 120, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800", "description": "Row past 84 sacred ghats at dawn as temple bells ring and hymns echo across the holy river."},
            {"city": "Varanasi", "name": "Dashashwamedh Evening Maha Aarti VIP Boat", "category": "Sightseeing", "estimated_cost": 25.0, "duration_minutes": 90, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1571536802807-30451e3955d8?w=800", "description": "Prime river view of the grand synchronized multi-tiered brass lamp offering ritual."},

            # Goa
            {"city": "Goa", "name": "Anjuna Coastal Parasailing & Jet Ski Package", "category": "Adventure", "estimated_cost": 35.0, "duration_minutes": 90, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800", "description": "High-adrenaline tandem flight over turquoise Arabian sea waves and jet ski sprint."},
            {"city": "Goa", "name": "Fontainhas Latin Quarter Portuguese Heritage Walk", "category": "Culture", "estimated_cost": 15.0, "duration_minutes": 120, "popularity_score": 92.0, "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800", "description": "Stroll through pastel colonial villas, art galleries, and authentic Goan-Portuguese bakeries."},

            # Manali
            {"city": "Manali", "name": "Solang Valley Paragliding & ATV Adventure", "category": "Adventure", "estimated_cost": 40.0, "duration_minutes": 180, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800", "description": "Tandem paraglide high over cedar valleys and ride all-terrain vehicles across mountain trails."},

            # Mumbai
            {"city": "Mumbai", "name": "Gateway of India & Elephanta Cave Island Cruise", "category": "Sightseeing", "estimated_cost": 28.0, "duration_minutes": 240, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800", "description": "Ferry past Mumbai harbour to ancient 6th-century rock-cut Shiva sculptures."},
            {"city": "Mumbai", "name": "South Bombay Art Deco & Marine Drive Street Food Walk", "category": "Food", "estimated_cost": 20.0, "duration_minutes": 180, "popularity_score": 93.0, "image_url": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800", "description": "Sample Mumbai pav bhaji, bun maska chai at Irani cafes, and take in the Queen's Necklace lights."},

            # Delhi
            {"city": "Delhi", "name": "Old Delhi Chandni Chowk Rickshaw & Food Trail", "category": "Food", "estimated_cost": 22.0, "duration_minutes": 180, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800", "description": "Navigate spice markets, historic Paranthe Wali Gali, and sample royal Mughal kebabs."},

            # Rishikesh
            {"city": "Rishikesh", "name": "Shivpuri to Laxman Jhula Grade III River Rafting", "category": "Adventure", "estimated_cost": 25.0, "duration_minutes": 180, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1600100397608-f010e421e4a4?w=800", "description": "Conquer Roller Coaster and Golf Course rapids on the crystal Himalayan Ganges."},

            # Nice & French Riviera (France)
            {"city": "Nice & French Riviera", "name": "Promenade des Anglais & Monaco Monte Carlo VIP Day Tour", "category": "Sightseeing", "estimated_cost": 85.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800", "description": "Drive the scenic Moyenne Corniche, visit perfume makers in Èze, and tour Monaco's Grand Prix circuit."},

            # Lyon (France)
            {"city": "Lyon", "name": "Vieux Lyon Renaissance Traboules & Michelin Bouchon Tasting", "category": "Food", "estimated_cost": 60.0, "duration_minutes": 210, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1524397031866-50854483a992?w=800", "description": "Explore secret passageways and indulge in Lyon's famous charcuterie, cheeses, and Beaujolais wine."},

            # Milan & Lake Como (Italy)
            {"city": "Milan & Lake Como", "name": "Duomo Rooftop Terraces & Lake Como Bellagio Cruise", "category": "Sightseeing", "estimated_cost": 90.0, "duration_minutes": 480, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1513581166391-887a96ddeafd?w=800", "description": "Walk among the Gothic marble spires of Milan Duomo, then take an express cruise to pearl of Lake Como: Bellagio."},

            # Amalfi Coast & Capri (Italy)
            {"city": "Amalfi Coast & Capri", "name": "Positano & Capri Blue Grotto Private Boat Tour", "category": "Adventure", "estimated_cost": 120.0, "duration_minutes": 420, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800", "description": "Cruise past pastel cliffside villas, swim in emerald sea coves, and enter the glowing Blue Grotto on Capri."},

            # Athens & Acropolis (Greece)
            {"city": "Athens & Acropolis", "name": "Acropolis Parthenon & Ancient Plaka Twilight Tour", "category": "Culture", "estimated_cost": 45.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1555993539-1732b0258235?w=800", "description": "Skip-the-line guided ascent to the 2,500-year-old Parthenon followed by authentic Greek meze in Plaka."},

            # Seville & Andalusia (Spain)
            {"city": "Seville & Andalusia", "name": "Royal Alcázar Palace & Authentic Flamenco Show", "category": "Culture", "estimated_cost": 48.0, "duration_minutes": 210, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800", "description": "Moorish arches, royal gardens, and a passionate live flamenco performance in the historic Santa Cruz quarter."},

            # Edinburgh (United Kingdom)
            {"city": "Edinburgh", "name": "Edinburgh Castle & Royal Mile Underground Vaults", "category": "Sightseeing", "estimated_cost": 40.0, "duration_minutes": 180, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=800", "description": "Crown jewels of Scotland on Castle Rock and mysterious 18th-century underground haunted vaults."},

            # Osaka & Nara (Japan)
            {"city": "Osaka & Nara", "name": "Dotonbori Street Food Feast & Nara Deer Park Tour", "category": "Food", "estimated_cost": 50.0, "duration_minutes": 240, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1590253287710-72b75752a705?w=800", "description": "Sample hot takoyaki and kushikatsu under the Glico sign, then feed bowing sacred deer at Todai-ji Giant Buddha temple."},

            # Ubud & Nusa Penida (Indonesia)
            {"city": "Ubud & Nusa Penida", "name": "Kelingking T-Rex Cliff & Tegallalang Rice Terrace Swing", "category": "Adventure", "estimated_cost": 65.0, "duration_minutes": 480, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800", "description": "Fast boat to Nusa Penida's iconic T-Rex cliff and thrilling jungle swings over lush emerald rice paddies."},

            # Chiang Mai (Thailand)
            {"city": "Chiang Mai", "name": "Ethical Elephant Jungle Sanctuary & Doi Suthep Golden Temple", "category": "Nature", "estimated_cost": 55.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1512553353614-82a7370096dc?w=800", "description": "Bathe and feed rescued elephants respectfully, followed by a sunset climb to mountaintop Wat Phra That Doi Suthep."},

            # Busan & Jeju Island (South Korea)
            {"city": "Busan & Jeju Island", "name": "Gamcheon Cultural Village & Seongsan Ilchulbong Sunrise", "category": "Sightseeing", "estimated_cost": 50.0, "duration_minutes": 300, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=800", "description": "Explore rainbow hillside art houses in Busan and volcanic tuff cone crater viewpoints on Jeju Island."},

            # Da Nang & Hoi An (Vietnam)
            {"city": "Da Nang & Hoi An", "name": "Golden Hands Bridge & Hoi An Lantern Night River Boat", "category": "Sightseeing", "estimated_cost": 45.0, "duration_minutes": 300, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800", "description": "Walk among the giant stone hands holding the bridge in the clouds, and release glowing lanterns onto Hoi An's river."},

            # Miami & South Beach (United States)
            {"city": "Miami & South Beach", "name": "South Beach Art Deco & Biscayne Bay Celebrity Yacht Tour", "category": "Sightseeing", "estimated_cost": 65.0, "duration_minutes": 180, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1506953823976-52e1fdc0149a?w=800", "description": "Stroll neon Ocean Drive and take a cruise past Star Island millionaire mansions and Miami skyline."},

            # Vancouver & Whistler (Canada)
            {"city": "Vancouver & Whistler", "name": "Capilano Suspension Bridge & Peak 2 Peak Gondola", "category": "Adventure", "estimated_cost": 85.0, "duration_minutes": 360, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1559511260-66a65e09b2ee?w=800", "description": "Walk among tree canopies 230 feet above the river and ride the world's highest unsupported cableway at Whistler."},

            # São Paulo (Brazil)
            {"city": "São Paulo", "name": "Paulista Avenue Modern Art & Beco do Batman Graffiti Walk", "category": "Culture", "estimated_cost": 30.0, "duration_minutes": 180, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1543059080-f9b1272213d5?w=800", "description": "Explore Latin America's top modern art museum and vibrant open-air street art galleries in Vila Madalena."},

            # Abu Dhabi (United Arab Emirates)
            {"city": "Abu Dhabi", "name": "Sheikh Zayed Grand Mosque & Louvre Abu Dhabi VIP Tour", "category": "Culture", "estimated_cost": 60.0, "duration_minutes": 300, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800", "description": "Marvel at the world's largest hand-knotted carpet and white marble domes, then visit Jean Nouvel's museum under the sea dome."},

            # Luxor & Valley of the Kings (Egypt)
            {"city": "Luxor & Valley of the Kings", "name": "Sunrise Nile Hot Air Balloon & King Tut Pharaoh Tomb", "category": "Adventure", "estimated_cost": 95.0, "duration_minutes": 360, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=800", "description": "Soar over the illuminated Nile river at sunrise, followed by exploring underground tombs of ancient Pharaohs."},

            # Paris (France)
            {"city": "Paris", "name": "Eiffel Tower Summit & Champagne", "category": "Sightseeing", "estimated_cost": 45.0, "duration_minutes": 150, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=800", "description": "Glass elevator ascent to the summit for panoramic 360-degree views of the Parisian skyline."},
            {"city": "Paris", "name": "Louvre Museum Masterpieces Guided Tour", "category": "Culture", "estimated_cost": 65.0, "duration_minutes": 180, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1565099824688-e93eb20fe622?w=800", "description": "Skip-the-line guided access to the Mona Lisa, Venus de Milo, and Winged Victory."},
            {"city": "Paris", "name": "Seine River Evening Dinner Cruise", "category": "Food", "estimated_cost": 95.0, "duration_minutes": 150, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800", "description": "3-course French gourmet meal gliding past illuminated bridges and Notre-Dame Cathedral."},

            # Rome (Italy)
            {"city": "Rome", "name": "Colosseum Arena Floor & Ancient Roman Forum VIP", "category": "Sightseeing", "estimated_cost": 55.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800", "description": "Walk directly where gladiators fought and explore the ruins of Julius Caesar's senate."},
            {"city": "Rome", "name": "Vatican Museums, Sistine Chapel & St. Peter's Basilica", "category": "Culture", "estimated_cost": 70.0, "duration_minutes": 210, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800", "description": "Michelangelo's ceiling frescoes and world's greatest Renaissance sculpture collection."},

            # Venice (Italy)
            {"city": "Venice", "name": "Grand Canal Gondola Serenade & St. Mark's Basilica", "category": "Sightseeing", "estimated_cost": 65.0, "duration_minutes": 150, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?w=800", "description": "Glide along historic palazzo canals followed by gold mosaics of St. Mark's cathedral."},
            {"city": "Venice", "name": "Murano Glass Blowing & Burano Lace Island Tour", "category": "Culture", "estimated_cost": 45.0, "duration_minutes": 240, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?w=800", "description": "Watch master glassmakers and explore pastel rainbow colored fishermen houses."},

            # Swiss Alps (Switzerland)
            {"city": "Swiss Alps", "name": "Matterhorn Glacier Paradise 3S Cable Car", "category": "Sightseeing", "estimated_cost": 95.0, "duration_minutes": 240, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800", "description": "Ride Europe's highest 3S cableway to 3,883 meters overlooking 38 Alpine 4000-meter summits."},
            {"city": "Swiss Alps", "name": "Jungfraujoch Top of Europe High-Speed Cogwheel Train", "category": "Adventure", "estimated_cost": 140.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800", "description": "Travel inside the Eiger mountain to the glacier ice palace and Aletsch glacier viewpoint."},

            # Santorini (Greece)
            {"city": "Santorini", "name": "Oia Sunset Luxury Catamaran Sailing & BBQ", "category": "Adventure", "estimated_cost": 110.0, "duration_minutes": 300, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800", "description": "Sail to the volcanic hot springs, Red Beach, and watch the world-famous Oia sunset with Greek dining."},

            # Barcelona (Spain)
            {"city": "Barcelona", "name": "Sagrada Família Fast-Track & Towers Entry", "category": "Sightseeing", "estimated_cost": 42.0, "duration_minutes": 120, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800", "description": "Antoni Gaudí's unfinished architectural marvel with stained-glass tree canopy pillars."},

            # Berlin & Munich (Germany)
            {"city": "Berlin", "name": "Berlin Wall East Side Gallery & Cold War Bunker Tour", "category": "Culture", "estimated_cost": 30.0, "duration_minutes": 180, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1560969184-10fe8719e047?w=800", "description": "Walk through 1.3km of preserved murals, Checkpoint Charlie, and subterranean underground shelters."},
            {"city": "Munich", "name": "Neuschwanstein Fairy-Tale Castle Day Expedition", "category": "Sightseeing", "estimated_cost": 85.0, "duration_minutes": 480, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1595867818082-083862f3d630?w=800", "description": "King Ludwig II's Disney-inspiring castle nestled in the Bavarian alpine foothills."},

            # Lisbon & Porto (Portugal)
            {"city": "Lisbon & Porto", "name": "Sintra Pena Palace & Cabo da Roca Coastal Drive", "category": "Sightseeing", "estimated_cost": 55.0, "duration_minutes": 300, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1509822929063-6b6cfc9b42f2?w=800", "description": "Explore the romantic candy-colored palace and the westernmost point of continental Europe."},
            {"city": "Lisbon & Porto", "name": "Porto Douro Valley Wine Tasting River Cruise", "category": "Food", "estimated_cost": 75.0, "duration_minutes": 360, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800", "description": "Sail past terraced vineyards on a traditional Rabelo boat with Port wine cellar tastings."},

            # Florence (Italy)
            {"city": "Florence", "name": "Uffizi Gallery Botticelli & Renaissance Masters", "category": "Culture", "estimated_cost": 48.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1543429776-2782fc8e1acd?w=800", "description": "Marvel at The Birth of Venus and Da Vinci masterworks with an art historian."},
            {"city": "Florence", "name": "Brunelleschi Dome Climb & Tuscan Sunset Gelato Walk", "category": "Sightseeing", "estimated_cost": 35.0, "duration_minutes": 150, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1543429776-2782fc8e1acd?w=800", "description": "Climb 463 stone steps to the Duomo cupola overlooking terracotta roofs."},

            # London (United Kingdom)
            {"city": "London", "name": "Tower of London & Crown Jewels Early VIP Entry", "category": "Culture", "estimated_cost": 45.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800", "description": "Be the first inside to see the Koh-i-Noor diamond and meet the Yeoman Warders."},
            {"city": "London", "name": "Westminster Abbey & Big Ben Historic Walking Tour", "category": "Sightseeing", "estimated_cost": 30.0, "duration_minutes": 150, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800", "description": "Explore royal coronation grounds, Parliament square, and historic London pubs."},

            # Zurich & Lucerne (Switzerland)
            {"city": "Zurich & Lucerne", "name": "Mount Pilatus Dragon Ride Aerial Cableway", "category": "Adventure", "estimated_cost": 85.0, "duration_minutes": 240, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=800", "description": "Ride the world's steepest cogwheel railway and scenic panoramic gondola over Lake Lucerne."},

            # Madrid (Spain)
            {"city": "Madrid", "name": "Prado Museum & Royal Palace of Madrid VIP Guided Tour", "category": "Culture", "estimated_cost": 50.0, "duration_minutes": 210, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800", "description": "Velasquez and Goya masterpieces followed by the opulent 3,000-room royal palace chambers."},

            # Amsterdam (Netherlands)
            {"city": "Amsterdam", "name": "Canal Ring Evening Cruise with Dutch Artisanal Cheese", "category": "Food", "estimated_cost": 40.0, "duration_minutes": 120, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?w=800", "description": "Gliding under illuminated 17th-century canal bridges with craft Dutch beer and gouda."},

            # Vienna (Austria)
            {"city": "Vienna", "name": "Schönbrunn Palace Grand Imperial Apartments Tour", "category": "Sightseeing", "estimated_cost": 42.0, "duration_minutes": 180, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=800", "description": "Habsburg summer palace with lavish Rococo state rooms and hilltop Gloriette vistas."},

            # Prague (Czech Republic)
            {"city": "Prague", "name": "Prague Castle Complex & St. Vitus Gothic Cathedral", "category": "Sightseeing", "estimated_cost": 30.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1541849546-216549ae216d?w=800", "description": "Walk the ancient Golden Lane and cross the historic 14th-century Charles Bridge at sunset."},

            # Reykjavik (Iceland)
            {"city": "Reykjavik", "name": "Golden Circle Geysir, Gullfoss & Thingvellir Rift", "category": "Nature", "estimated_cost": 95.0, "duration_minutes": 420, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800", "description": "Walk between North American and Eurasian tectonic plates and see erupting geysers."},
            {"city": "Reykjavik", "name": "Blue Lagoon Geothermal Mineral Baths & Silica Mud", "category": "Adventure", "estimated_cost": 110.0, "duration_minutes": 240, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800", "description": "Relax in milky blue warm geothermal seawater surrounded by volcanic lava fields."},

            # Oslo & Bergen (Norway)
            {"city": "Oslo & Bergen", "name": "Sognefjord Cruise & Flåm Mountain Railway", "category": "Nature", "estimated_cost": 130.0, "duration_minutes": 480, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800", "description": "Sail Norway's deepest fiord and ascend 2,800 feet on the world's most scenic steep railway."},

            # Amritsar (Punjab)
            {"city": "Amritsar", "name": "Golden Temple Sunrise Darshan & Community Langar", "category": "Culture", "estimated_cost": 10.0, "duration_minutes": 180, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1588096344356-9b44917a14e2?w=800", "description": "Gleaming golden sanctum reflection in the holy Amrit Sarovar lake and free meal kitchen."},
            {"city": "Amritsar", "name": "Wagah Border Sunset Beating Retreat Ceremony", "category": "Sightseeing", "estimated_cost": 15.0, "duration_minutes": 180, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1588096344356-9b44917a14e2?w=800", "description": "High-energy military drill, patriotic flag-lowering parade, and border fanfare."},

            # Darjeeling (West Bengal)
            {"city": "Darjeeling", "name": "Tiger Hill Kanchenjunga Sunrise & Batasia Loop", "category": "Nature", "estimated_cost": 20.0, "duration_minutes": 210, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800", "description": "Dawn light turning snow on the world's 3rd highest peak pink, and UNESCO toy train ride."},

            # Puducherry
            {"city": "Puducherry", "name": "French Quarter Heritage Cycling & Auroville Tour", "category": "Culture", "estimated_cost": 22.0, "duration_minutes": 240, "popularity_score": 95.0, "image_url": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", "description": "Ride past yellow colonial villas, promenade beach, and visit the golden dome Matrimandir."},

            # Shillong & Cherrapunji (Meghalaya)
            {"city": "Shillong & Cherrapunji", "name": "Double Decker Living Root Bridge Rainforest Trek", "category": "Adventure", "estimated_cost": 35.0, "duration_minutes": 420, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800", "description": "Hike through tropical valleys to bio-engineered living tree root bridges over turquoise rivers."},

            # Hampi (Karnataka)
            {"city": "Hampi", "name": "Virupaksha Temple, Stone Chariot & Coracle River Boat", "category": "Sightseeing", "estimated_cost": 25.0, "duration_minutes": 240, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1600100397608-f010e421e4a4?w=800", "description": "Explore ancient Vijayanagara boulder ruins, carved stone chariot, and circular river boats."},

            # Shimla (Himachal Pradesh)
            {"city": "Shimla", "name": "Jakhoo Hill Cable Car & Ridge Heritage Mall Stroll", "category": "Sightseeing", "estimated_cost": 20.0, "duration_minutes": 180, "popularity_score": 94.0, "image_url": "https://images.unsplash.com/photo-1588096344356-9b44917a14e2?w=800", "description": "Ropeway ride to the 108ft giant Hanuman statue and colonial Christ Church on the Ridge."},

            # Tokyo (Japan)
            {"city": "Tokyo", "name": "Shinjuku Neon Alleyways & Izakaya Night Walk", "category": "Food", "estimated_cost": 55.0, "duration_minutes": 180, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800", "description": "Explore the vibrant alleyways of Kabukicho and Golden Gai with a local Tokyo insider."},
            {"city": "Tokyo", "name": "Tsukiji Outer Market Sushi Masterclass", "category": "Food", "estimated_cost": 85.0, "duration_minutes": 150, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800", "description": "Master the art of authentic nigiri rolling from veteran master chefs using morning fresh catch."},

            # Kyoto (Japan)
            {"city": "Kyoto", "name": "Fushimi Inari 10,000 Vermilion Torii Gates Dawn Hike", "category": "Culture", "estimated_cost": 15.0, "duration_minutes": 180, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800", "description": "Peaceful sacred mountain path through endless orange gates dedicated to the Shinto deity Inari."},

            # Bali (Indonesia)
            {"city": "Bali", "name": "Mount Batur Sunrise Volcano Trek & Natural Hot Springs", "category": "Adventure", "estimated_cost": 50.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800", "description": "Early morning hike to watch sunrise above the clouds over Lake Batur followed by mineral hot springs."},

            # Singapore
            {"city": "Singapore", "name": "Gardens by the Bay Cloud Forest & Supertree Light Show", "category": "Sightseeing", "estimated_cost": 35.0, "duration_minutes": 180, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800", "description": "Indoor 35-meter waterfall dome and night synchronization light and music extravaganza."},

            # Bangkok (Thailand)
            {"city": "Bangkok", "name": "Grand Palace & Wat Arun Sunset Longtail Boat Cruise", "category": "Culture", "estimated_cost": 40.0, "duration_minutes": 240, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800", "description": "Emerald Buddha temple followed by traditional wooden longtail boat along Chao Phraya river."},

            # Phuket (Thailand)
            {"city": "Phuket", "name": "Phi Phi Islands Speedboat & Maya Bay Snorkeling", "category": "Adventure", "estimated_cost": 70.0, "duration_minutes": 480, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=800", "description": "Speedboat to world-famous Maya Bay lagoon, Monkey Beach, and turquoise coral reefs."},

            # Kuala Lumpur (Malaysia)
            {"city": "Kuala Lumpur", "name": "Petronas Twin Towers Skybridge & Batu Caves Rainbow Stairway", "category": "Sightseeing", "estimated_cost": 32.0, "duration_minutes": 240, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800", "description": "Walk the 41st floor double-decker skybridge and climb 272 colorful limestone cave steps."},

            # Seoul (South Korea)
            {"city": "Seoul", "name": "Gyeongbokgung Palace Royal Hanbok Experience & Bukchon Village", "category": "Culture", "estimated_cost": 28.0, "duration_minutes": 210, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1538485399081-7191377e8241?w=800", "description": "Dress in traditional silk Hanbok for free VIP palace entry and walk historic hanok alleys."},

            # Maldives
            {"city": "Maldives", "name": "Overwater Coral Reef Manta Ray Snorkeling & Sunset Cruise", "category": "Adventure", "estimated_cost": 95.0, "duration_minutes": 180, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800", "description": "Swim alongside wild manta rays and sea turtles over pristine turquoise coral gardens."},

            # Hanoi (Vietnam)
            {"city": "Hanoi", "name": "Ha Long Bay Luxury Day Cruise & Hidden Cave Kayak", "category": "Nature", "estimated_cost": 65.0, "duration_minutes": 480, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800", "description": "Cruise emerald waters past 1,600 limestone karst islands and paddle through water caves."},

            # New York (USA)
            {"city": "New York", "name": "Summit One Vanderbilt Glass Skydeck", "category": "Sightseeing", "estimated_cost": 48.0, "duration_minutes": 120, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800", "description": "Mirrored sky deck blending immersive art and breathtaking unobstructed Empire State views."},

            # San Francisco (USA)
            {"city": "San Francisco", "name": "Golden Gate Bridge Electric Bike Tour & Sausalito Ferry", "category": "Adventure", "estimated_cost": 45.0, "duration_minutes": 240, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800", "description": "Cycle across the iconic red suspension bridge to seaside artisan town Sausalito."},

            # Los Angeles & Las Vegas (USA)
            {"city": "Los Angeles & Las Vegas", "name": "Grand Canyon West Rim Helicopter Landing & Vegas Strip Flight", "category": "Adventure", "estimated_cost": 290.0, "duration_minutes": 300, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1581351721010-8cf859cb14a4?w=800", "description": "Fly 3,500 feet into the canyon floor with champagne and glide over illuminated Vegas neon."},

            # Hawaii (USA)
            {"city": "Hawaii", "name": "Maui Road to Hana Waterfalls & Black Sand Beach Tour", "category": "Nature", "estimated_cost": 95.0, "duration_minutes": 480, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800", "description": "620 curves through lush bamboo rainforests, lava tubes, and coastal blowholes."},

            # Banff (Canada)
            {"city": "Banff", "name": "Lake Louise & Moraine Lake Turquoise Canoe Adventure", "category": "Nature", "estimated_cost": 75.0, "duration_minutes": 240, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?w=800", "description": "Paddle wooden canoes on glacier-fed neon turquoise lakes framed by Ten Peaks."},

            # Toronto & Vancouver (Canada)
            {"city": "Toronto & Vancouver", "name": "Capilano Suspension Bridge Treetops & Granville Island Food", "category": "Adventure", "estimated_cost": 55.0, "duration_minutes": 240, "popularity_score": 96.0, "image_url": "https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?w=800", "description": "Walk 230 feet above the roaring river among 250-year-old coastal Douglas firs."},

            # Rio de Janeiro (Brazil)
            {"city": "Rio de Janeiro", "name": "Christ the Redeemer Corcovado Cog Train & Sugarloaf Cable Car", "category": "Sightseeing", "estimated_cost": 65.0, "duration_minutes": 300, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800", "description": "Visit the 98-foot Art Deco wonder atop Corcovado mountain and glass cable car to Sugarloaf."},

            # Cusco & Machu Picchu (Peru)
            {"city": "Cusco & Machu Picchu", "name": "Machu Picchu Lost Inca Citadel Guided Sunrise", "category": "Sightseeing", "estimated_cost": 130.0, "duration_minutes": 360, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800", "description": "Scenic Vistadome train and private guided tour of the iconic mountaintop Inca stone terraces."},

            # Dubai (UAE)
            {"city": "Dubai", "name": "Burj Khalifa Level 148 Sky & Desert Dune Safari", "category": "Sightseeing", "estimated_cost": 120.0, "duration_minutes": 360, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800", "description": "Observation deck entry followed by 4x4 dune bashing, falconry, and VIP Arabian BBQ camp."},

            # Cairo (Egypt)
            {"city": "Cairo", "name": "Great Pyramids of Giza & Sphinx Private Sunset Camel Safari", "category": "Sightseeing", "estimated_cost": 45.0, "duration_minutes": 240, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=800", "description": "Camel trek across the desert dunes with unobstructed panoramic views of all 3 Giza pyramids."},

            # Istanbul & Cappadocia (Turkey)
            {"city": "Istanbul & Cappadocia", "name": "Cappadocia Sunrise Hot Air Balloon Flight", "category": "Adventure", "estimated_cost": 160.0, "duration_minutes": 180, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800", "description": "Float gently at sunrise over fairy chimneys, cave dwellings, and volcanic rock valleys."},
            {"city": "Istanbul & Cappadocia", "name": "Hagia Sophia & Bosphorus Sunset Cruise", "category": "Sightseeing", "estimated_cost": 40.0, "duration_minutes": 240, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800", "description": "Tour the 1,500-year-old architectural masterpiece and cruise between Europe and Asia continents."},

            # Cape Town (South Africa)
            {"city": "Cape Town", "name": "Table Mountain Rotating Cableway & Cape Point Penguins", "category": "Nature", "estimated_cost": 65.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800", "description": "Ascend the iconic flat-top mountain and visit the African penguin colony at Boulders Beach."},

            # Marrakech (Morocco)
            {"city": "Marrakech", "name": "Jardin Majorelle, Bahia Palace & Medina Food Tasting", "category": "Culture", "estimated_cost": 40.0, "duration_minutes": 240, "popularity_score": 97.0, "image_url": "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800", "description": "Yves Saint Laurent blue botanical garden, Moorish palaces, and hot pastilla pastries."},

            # Sydney (Australia)
            {"city": "Sydney", "name": "Sydney Harbour Bridge Dawn Climb", "category": "Adventure", "estimated_cost": 180.0, "duration_minutes": 210, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800", "description": "Scale the iconic steel arches 134 meters above the water as dawn breaks over the Opera House."},

            # Queenstown (New Zealand)
            {"city": "Queenstown", "name": "Milford Sound Fiord Cruise & Scenic Glacier Flight", "category": "Nature", "estimated_cost": 210.0, "duration_minutes": 360, "popularity_score": 99.0, "image_url": "https://images.unsplash.com/photo-1589802829985-817e51171b92?w=800", "description": "Cruise directly beneath Stirling Falls and Mitre Peak in the world's 8th natural wonder."},

            # Auckland & Rotorua (New Zealand)
            {"city": "Auckland & Rotorua", "name": "Hobbiton Movie Set Tour & Te Puia Geothermal Geysers", "category": "Sightseeing", "estimated_cost": 95.0, "duration_minutes": 360, "popularity_score": 98.0, "image_url": "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800", "description": "Walk among 44 hobbit holes in the lush Shire followed by boiling mud pools and Pohutu geyser."}
        ]

        for act in activities_data:
            city_id = created_cities.get(act["city"])
            if city_id:
                existing_act = db.query(Activity).filter(Activity.city_id == city_id, Activity.name == act["name"]).first()
                if not existing_act:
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
                else:
                    existing_act.category = act["category"]
                    existing_act.estimated_cost = act["estimated_cost"]
                    existing_act.duration_minutes = act["duration_minutes"]
                    existing_act.popularity_score = act["popularity_score"]
                    existing_act.image_url = act["image_url"]
                    existing_act.description = act["description"]

        db.commit()
        print(f"[SUCCESS] Seeded/Verified {len(activities_data)} Curated Activities")

        # 4. Multi-City Trips Seeding (Demo User Trips with Itinerary Items, Stops, Expenses & Shares)
        today = date.today()

        # Trip 1: Grand Royal Rajasthan & Mughal Heritage
        t1 = db.query(Trip).filter(Trip.user_id == demo_user_id, Trip.name.like("%Rajasthan%")).first()
        if not t1:
            t1 = Trip(
                user_id=demo_user_id,
                name="Grand Royal Rajasthan & Mughal Heritage",
                description="An epic 8-day expedition across Pink City palaces in Jaipur, sunrise at the Taj Mahal in Agra, and romantic Lake Pichola in Udaipur.",
                cover_image_url="https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&auto=format&fit=crop&q=80",
                start_date=today + timedelta(days=5),
                end_date=today + timedelta(days=13),
                status="upcoming",
                is_public=True
            )
            db.add(t1)
            db.flush()

            # Stops for Trip 1
            jaipur_id = created_cities.get("Jaipur")
            agra_id = created_cities.get("Agra")
            udaipur_id = created_cities.get("Udaipur")

            if jaipur_id:
                s1 = TripStop(trip_id=t1.id, city_id=jaipur_id, arrival_date=today + timedelta(days=5), departure_date=today + timedelta(days=8), order_index=1, budget=750.0, notes="Stay in historic haveli near Amer")
                db.add(s1)
                db.flush()
                db.add(ItineraryItem(trip_stop_id=s1.id, item_type="activity", title="Amber Fort & Sheesh Mahal Exploration", date=today + timedelta(days=6), start_time=time(9, 30), end_time=time(12, 30), estimated_cost=25.0, order_index=1))
                db.add(ItineraryItem(trip_stop_id=s1.id, item_type="activity", title="Hawa Mahal & City Palace Royal Walk", date=today + timedelta(days=6), start_time=time(14, 0), end_time=time(17, 0), estimated_cost=20.0, order_index=2))
                db.add(ItineraryItem(trip_stop_id=s1.id, item_type="activity", title="Chokhi Dhani Rajasthani Feast & Folk Dance", date=today + timedelta(days=7), start_time=time(19, 0), end_time=time(22, 30), estimated_cost=30.0, order_index=3))

            if agra_id:
                s2 = TripStop(trip_id=t1.id, city_id=agra_id, arrival_date=today + timedelta(days=8), departure_date=today + timedelta(days=10), order_index=2, budget=450.0, notes="Early sunrise entry to Taj Mahal")
                db.add(s2)
                db.flush()
                db.add(ItineraryItem(trip_stop_id=s2.id, item_type="activity", title="Taj Mahal Sunrise Guided VIP Tour", date=today + timedelta(days=9), start_time=time(6, 0), end_time=time(9, 30), estimated_cost=35.0, order_index=1))
                db.add(ItineraryItem(trip_stop_id=s2.id, item_type="activity", title="Agra Fort & Mughal Empire Heritage Trail", date=today + timedelta(days=9), start_time=time(11, 0), end_time=time(13, 30), estimated_cost=22.0, order_index=2))

            if udaipur_id:
                s3 = TripStop(trip_id=t1.id, city_id=udaipur_id, arrival_date=today + timedelta(days=10), departure_date=today + timedelta(days=13), order_index=3, budget=650.0, notes="Lake view hotel room")
                db.add(s3)
                db.flush()
                db.add(ItineraryItem(trip_stop_id=s3.id, item_type="activity", title="City Palace & Lake Pichola Sunset Boat Cruise", date=today + timedelta(days=11), start_time=time(16, 0), end_time=time(19, 0), estimated_cost=32.0, order_index=1))
                db.add(ItineraryItem(trip_stop_id=s3.id, item_type="activity", title="Bagore Ki Haveli Dharohar Dance Performance", date=today + timedelta(days=11), start_time=time(19, 0), end_time=time(20, 30), estimated_cost=15.0, order_index=2))

            # Categorized Expenses for Trip 1
            db.add(TripExpense(trip_id=t1.id, category="Transport", description="Interstate AC Train & Private Chauffeur", amount=280.0, expense_date=today + timedelta(days=5)))
            db.add(TripExpense(trip_id=t1.id, category="Accommodation", description="Heritage Havelis & Lake Pichola Resort", amount=620.0, expense_date=today + timedelta(days=5)))
            db.add(TripExpense(trip_id=t1.id, category="Food", description="Royal Rajasthani Thali & Rooftop Dinners", amount=220.0, expense_date=today + timedelta(days=6)))
            db.add(TripExpense(trip_id=t1.id, category="Activities", description="Monuments, Guides & Sunset Boat Passes", amount=179.0, expense_date=today + timedelta(days=6)))

            # Share token
            db.add(TripShare(trip_id=t1.id, share_token=str(uuid.uuid4())[:12], is_active=True))
            db.commit()
            print("[SUCCESS] Seeded Grand Rajasthan Trip with Stops, Items & Expenses")

        # Trip 2: European Romance: Paris, Swiss Alps & Rome
        t2 = db.query(Trip).filter(Trip.user_id == demo_user_id, Trip.name.like("%European%")).first()
        if not t2:
            t2 = Trip(
                user_id=demo_user_id,
                name="European Grand Tour: Paris, Swiss Alps & Rome",
                description="Classic European capitals and majestic mountain peaks: Eiffel Tower champagne, Swiss 3S cableways, and ancient Colosseum arena floor.",
                cover_image_url="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
                start_date=today + timedelta(days=25),
                end_date=today + timedelta(days=36),
                status="upcoming",
                is_public=True
            )
            db.add(t2)
            db.flush()

            paris_id = created_cities.get("Paris")
            swiss_id = created_cities.get("Swiss Alps")
            rome_id = created_cities.get("Rome")

            if paris_id:
                sp1 = TripStop(trip_id=t2.id, city_id=paris_id, arrival_date=today + timedelta(days=25), departure_date=today + timedelta(days=29), order_index=1, budget=1200.0, notes="Stay near Le Marais")
                db.add(sp1)
                db.flush()
                db.add(ItineraryItem(trip_stop_id=sp1.id, item_type="activity", title="Eiffel Tower Summit & Champagne", date=today + timedelta(days=26), start_time=time(10, 0), end_time=time(12, 30), estimated_cost=45.0, order_index=1))
                db.add(ItineraryItem(trip_stop_id=sp1.id, item_type="activity", title="Louvre Museum Masterpieces Guided Tour", date=today + timedelta(days=27), start_time=time(14, 0), end_time=time(17, 0), estimated_cost=65.0, order_index=2))
                db.add(ItineraryItem(trip_stop_id=sp1.id, item_type="activity", title="Seine River Evening Dinner Cruise", date=today + timedelta(days=27), start_time=time(19, 30), end_time=time(22, 0), estimated_cost=95.0, order_index=3))

            if swiss_id:
                sp2 = TripStop(trip_id=t2.id, city_id=swiss_id, arrival_date=today + timedelta(days=29), departure_date=today + timedelta(days=32), order_index=2, budget=1400.0, notes="Zermatt Chalet")
                db.add(sp2)
                db.flush()
                db.add(ItineraryItem(trip_stop_id=sp2.id, item_type="activity", title="Matterhorn Glacier Paradise 3S Cable Car", date=today + timedelta(days=30), start_time=time(9, 0), end_time=time(14, 0), estimated_cost=95.0, order_index=1))
                db.add(ItineraryItem(trip_stop_id=sp2.id, item_type="activity", title="Interlaken Tandem Paragliding over Lake Brienz", date=today + timedelta(days=31), start_time=time(11, 0), end_time=time(13, 0), estimated_cost=160.0, order_index=2))

            if rome_id:
                sp3 = TripStop(trip_id=t2.id, city_id=rome_id, arrival_date=today + timedelta(days=32), departure_date=today + timedelta(days=36), order_index=3, budget=950.0, notes="Near Pantheon")
                db.add(sp3)
                db.flush()
                db.add(ItineraryItem(trip_stop_id=sp3.id, item_type="activity", title="Colosseum Arena Floor & Ancient Roman Forum VIP", date=today + timedelta(days=33), start_time=time(9, 30), end_time=time(13, 0), estimated_cost=55.0, order_index=1))
                db.add(ItineraryItem(trip_stop_id=sp3.id, item_type="activity", title="Vatican Museums, Sistine Chapel & St. Peter's", date=today + timedelta(days=34), start_time=time(13, 30), end_time=time(17, 30), estimated_cost=70.0, order_index=2))

            # Expenses
            db.add(TripExpense(trip_id=t2.id, category="Transport", description="Eurostar & Swiss Scenic Rail Passes", amount=620.0, expense_date=today + timedelta(days=25)))
            db.add(TripExpense(trip_id=t2.id, category="Accommodation", description="Boutique Hotels & Swiss Alpine Chalet", amount=1450.0, expense_date=today + timedelta(days=25)))
            db.add(TripExpense(trip_id=t2.id, category="Food", description="French Bistros, Swiss Fondue & Roman Trattorias", amount=580.0, expense_date=today + timedelta(days=26)))
            db.add(TripExpense(trip_id=t2.id, category="Activities", description="Cableway, Museums & Arena Floor Tickets", amount=585.0, expense_date=today + timedelta(days=26)))
            db.add(TripShare(trip_id=t2.id, share_token="europe-vip-2026", is_active=True))
            db.commit()
            print("[SUCCESS] Seeded European Grand Tour Trip")

        # 5. Rich Community Travel Stories
        community_posts_data = [
            {
                "user_id": demo_user_id,
                "title": "Secret Sunset Spot in Oia, Santorini without the crowds",
                "content": "Skip the main castle ruins where thousands pack like sardines! Instead, take the quiet cobblestone path down towards Ammoudi Bay near the old windmill 45 minutes before golden hour. You will have panoramic views of the caldera in total serenity.",
                "image_url": "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
                "likes_count": 142
            },
            {
                "user_id": demo_user_id,
                "title": "Why Visiting the White Desert in Rann of Kutch during Full Moon is Magical",
                "content": "The salt plains reflect the moonlight so intensely that the entire earth glows like silver snow. Make sure to stay inside the tent city during Rann Utsav for the folk music and hot Kutchi kadhi.",
                "image_url": "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800",
                "likes_count": 98
            },
            {
                "user_id": demo_user_id,
                "title": "How to do 48 Hours in Tokyo on a Smart Budget",
                "content": "Use the 72-Hour Tokyo Subway Pass ($11), eat at Tsukiji outer market for breakfast ($8), and don't miss the free panoramic observation deck at Tokyo Metropolitan Government Building instead of paying $30 for SkyTree.",
                "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800",
                "likes_count": 185
            },
            {
                "user_id": demo_user_id,
                "title": "Glacier Express Train in Switzerland: Left or Right Side Window?",
                "content": "Pro-tip: Sit on the right-hand side when traveling from Zermatt to St. Moritz! You get the iconic view crossing the Landwasser Viaduct curve over the gorge perfectly centered in your panoramic window.",
                "image_url": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800",
                "likes_count": 124
            },
            {
                "user_id": demo_user_id,
                "title": "Hidden Rooftop Cafe overlooking the Taj Mahal at Sunset",
                "content": "Visit Saniya Palace rooftop in Taj Ganj right as dusk falls. For the price of a cup of masala chai, you get an uninterrupted, peaceful perspective of the monument changing from golden orange to deep violet.",
                "image_url": "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800",
                "likes_count": 210
            },
            {
                "user_id": demo_user_id,
                "title": "Chasing the Northern Lights in Reykjavik: My 5 Golden Rules",
                "content": "1. Check the aurora forecast cloud cover map religiously. 2. Rent a 4x4 and drive past Thingvellir away from city glow. 3. Use manual camera settings (ISO 1600, 4-second exposure, f/2.8). It was the most magical night of my life!",
                "image_url": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800",
                "likes_count": 178
            },
            {
                "user_id": demo_user_id,
                "title": "Backpacking through Meghalaya: The Double Decker Living Root Bridges",
                "content": "The 3,500 stone steps down to Nongriat village are steep, but crossing a 250-year-old bio-engineered bridge woven from living rubber fig roots over emerald swimming lagoons feels like entering Pandora from Avatar.",
                "image_url": "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800",
                "likes_count": 163
            },
            {
                "user_id": demo_user_id,
                "title": "Top 3 Gelato Shops in Florence Ranked by a Local Chef",
                "content": "Skip the piled-high artificial gelato in tourist squares! Head straight to Gelateria dei Neri (get the dark chocolate and salted caramel) and Perche No! (for the honey and cardamom). You will never look at ice cream the same way.",
                "image_url": "https://images.unsplash.com/photo-1543429776-2782fc8e1acd?w=800",
                "likes_count": 119
            },
            {
                "user_id": demo_user_id,
                "title": "Floating in a Hot Air Balloon over Cappadocia at Dawn",
                "content": "Waking up at 4:30 AM is totally worth it when over 100 colorful balloons lift into the crisp morning sky over honeycomb valleys and fairy chimneys in Göreme. An absolute bucket-list experience!",
                "image_url": "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800",
                "likes_count": 256
            },
            {
                "user_id": demo_user_id,
                "title": "Kayaking through Ha Long Bay Emerald Caves in Vietnam",
                "content": "Paddling silently into the dark arched caves and emerging into secluded lagoons surrounded by sheer vertical limestone cliffs alive with monkeys was unforgettable. Don't forget a waterproof dry bag!",
                "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800",
                "likes_count": 137
            }
        ]

        for p_data in community_posts_data:
            existing_post = db.query(CommunityPost).filter(CommunityPost.title == p_data["title"]).first()
            if not existing_post:
                post = CommunityPost(
                    user_id=p_data["user_id"],
                    title=p_data["title"],
                    content=p_data["content"],
                    image_url=p_data["image_url"],
                    likes_count=p_data["likes_count"]
                )
                db.add(post)
            else:
                existing_post.content = p_data["content"]
                existing_post.image_url = p_data["image_url"]
                existing_post.likes_count = p_data["likes_count"]

        db.commit()
        print(f"[SUCCESS] Seeded/Verified {len(community_posts_data)} Community Stories")
        print("[ALL COMPLETE] Database fully seeded with rich large-scale travel dataset!")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Database seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
