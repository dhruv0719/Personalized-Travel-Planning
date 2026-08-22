from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.db.database import engine, Base
from app.seed.seed_data import seed_database
from app.routers import (
    auth_router,
    profile_router,
    trips_router,
    cities_router,
    activities_router,
    stops_router,
    itinerary_router,
    budget_router,
    sharing_router,
    community_router,
    admin_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables
    Base.metadata.create_all(bind=engine)
    # Auto-seed initial master data if running with SQLite or empty database
    try:
        seed_database()
    except Exception as e:
        print(f"Seed note: {e}")
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="GlobeTrotter REST API for Personalized Travel Planning & Multi-City Itineraries",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits local Next.js frontend across any localhost port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API V1 Routers
api_prefix = settings.API_V1_STR

app.include_router(auth_router, prefix=api_prefix)
app.include_router(profile_router, prefix=api_prefix)
app.include_router(trips_router, prefix=api_prefix)
app.include_router(cities_router, prefix=api_prefix)
app.include_router(activities_router, prefix=api_prefix)
app.include_router(stops_router, prefix=api_prefix)
app.include_router(itinerary_router, prefix=api_prefix)
app.include_router(budget_router, prefix=api_prefix)
app.include_router(sharing_router, prefix=api_prefix)
app.include_router(community_router, prefix=api_prefix)
app.include_router(admin_router, prefix=api_prefix)


@app.get("/", tags=["Health"])
def root():
    return {
        "status": "online",
        "app": settings.PROJECT_NAME,
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}
