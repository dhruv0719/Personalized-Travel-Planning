from app.routers.auth import router as auth_router
from app.routers.profile import router as profile_router
from app.routers.trips import router as trips_router
from app.routers.cities import router as cities_router
from app.routers.activities import router as activities_router
from app.routers.stops import router as stops_router
from app.routers.itinerary import router as itinerary_router
from app.routers.budget import router as budget_router
from app.routers.sharing import router as sharing_router
from app.routers.community import router as community_router
from app.routers.admin import router as admin_router

__all__ = [
    "auth_router",
    "profile_router",
    "trips_router",
    "cities_router",
    "activities_router",
    "stops_router",
    "itinerary_router",
    "budget_router",
    "sharing_router",
    "community_router",
    "admin_router",
]
