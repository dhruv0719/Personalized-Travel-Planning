from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.city import City
from app.db.models.activity import Activity
from app.schemas.city import CityResponse, CityCreate, CityUpdate
from app.schemas.activity import ActivityResponse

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

    if search:
        query = query.filter(
            (City.name.ilike(f"%{search}%")) | 
            (City.country.ilike(f"%{search}%")) | 
            (City.region.ilike(f"%{search}%"))
        )
    if country:
        query = query.filter(City.country.ilike(f"%{country}%"))
    if region:
        query = query.filter(City.region.ilike(f"%{region}%"))

    if sort_by == "popularity":
        query = query.order_by(City.popularity_score.desc())
    elif sort_by == "name":
        query = query.order_by(City.name.asc())
    elif sort_by == "cost_asc":
        query = query.order_by(City.cost_index.asc())
    elif sort_by == "cost_desc":
        query = query.order_by(City.cost_index.desc())

    return query.offset(offset).limit(limit).all()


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
