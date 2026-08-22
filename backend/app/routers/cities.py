from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.city import City
from app.db.models.activity import Activity
from app.schemas.city import CityResponse, CityCreate, CityUpdate
from app.schemas.activity import ActivityResponse

from sqlalchemy import or_
from app.core.search_utils import get_search_variations, escape_like, unaccent

router = APIRouter(prefix="/cities", tags=["Cities & Destinations"])


@router.get("", response_model=List[CityResponse], summary="Search and filter cities")
def list_cities(
    search: Optional[str] = Query(None, description="Search term for city name or country"),
    country: Optional[str] = Query(None, description="Filter by country"),
    region: Optional[str] = Query(None, description="Filter by continent / region"),
    sort_by: str = Query("popularity", description="Sort by: popularity, name, cost_asc, cost_desc"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(City)

    if region and region.lower() not in ("all", "undefined", "null", ""):
        query = query.filter(City.region.ilike(f"%{escape_like(region.strip())}%", escape="\\"))

    if sort_by == "popularity":
        query = query.order_by(City.popularity_score.desc())
    elif sort_by == "name":
        query = query.order_by(City.name.asc())
    elif sort_by == "cost_asc":
        query = query.order_by(City.cost_index.asc())
    elif sort_by == "cost_desc":
        query = query.order_by(City.cost_index.desc())

    cities = query.all()

    # Robust Unicode, Non-ASCII & Wildcard Unaccent Matching (Edge Cases 5.1 & 5.2)
    if search and search.lower() not in ("undefined", "null", ""):
        search_norm = unaccent(search).lower().strip()
        filtered = []
        for city in cities:
            name_norm = unaccent(city.name or "").lower()
            country_norm = unaccent(city.country or "").lower()
            desc_norm = unaccent(city.description or "").lower()
            if (search_norm in name_norm or search_norm in country_norm or search_norm in desc_norm):
                filtered.append(city)
        cities = filtered

    if country and country.lower() not in ("all", "undefined", "null", ""):
        country_norm = unaccent(country).lower().strip()
        cities = [c for c in cities if country_norm in unaccent(c.country or "").lower()]

    return cities[offset: offset + limit]


@router.get("/{city_id}", response_model=CityResponse, summary="Get city details")
def get_city(city_id: str, db: Session = Depends(get_db)):
    city = db.query(City).filter(City.id == city_id).first()
    if not city:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="City not found")
    return city


@router.get("/{city_id}/activities", response_model=List[ActivityResponse], summary="Get activities in a specific city")
def get_city_activities(
    city_id: str,
    category: Optional[str] = Query(None, description="Filter by activity category"),
    sort_by: str = Query("popularity", description="Sort by: popularity, cost_asc, cost_desc"),
    db: Session = Depends(get_db)
):
    city = db.query(City).filter(City.id == city_id).first()
    if not city:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="City not found")

    query = db.query(Activity).filter(Activity.city_id == city_id)
    if category:
        query = query.filter(Activity.category.ilike(f"%{category}%"))

    if sort_by == "popularity":
        query = query.order_by(Activity.popularity_score.desc())
    elif sort_by == "cost_asc":
        query = query.order_by(Activity.estimated_cost.asc())
    elif sort_by == "cost_desc":
        query = query.order_by(Activity.estimated_cost.desc())

    return query.all()


@router.post("", response_model=CityResponse, status_code=status.HTTP_201_CREATED, summary="Add a new city (Admin)")
def create_city(data: CityCreate, db: Session = Depends(get_db)):
    city = City(**data.model_dump())
    db.add(city)
    db.commit()
    db.refresh(city)
    return city
