from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.db.database import get_db
from app.db.models.activity import Activity
from app.schemas.activity import ActivityResponse, ActivityCreate, ActivityUpdate
from app.core.search_utils import get_search_variations, escape_like, unaccent

router = APIRouter(prefix="/activities", tags=["Activities & Things To Do"])


@router.get("", response_model=List[ActivityResponse], summary="Search and filter activities")
def list_activities(
    search: Optional[str] = Query(None, description="Search by activity name or description"),
    city_id: Optional[str] = Query(None, description="Filter by city ID"),
    category: Optional[str] = Query(None, description="Filter by category (Sightseeing, Food, Adventure, etc.)"),
    min_cost: Optional[float] = Query(None, ge=0),
    max_cost: Optional[float] = Query(None, ge=0),
    max_duration: Optional[int] = Query(None, description="Max duration in minutes"),
    sort_by: str = Query("popularity", description="Sort by: popularity, cost_asc, cost_desc, duration"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(Activity)

    # Contradictory filters handling (Edge Case 5.3)
    if min_cost is not None and max_cost is not None and min_cost > max_cost:
        min_cost, max_cost = max_cost, min_cost

    if city_id:
        query = query.filter(Activity.city_id == city_id)

    if category:
        cat_escaped = escape_like(category.strip())
        query = query.filter(Activity.category.ilike(f"%{cat_escaped}%", escape="\\"))

    if min_cost is not None:
        query = query.filter(Activity.estimated_cost >= min_cost)
    if max_cost is not None:
        query = query.filter(Activity.estimated_cost <= max_cost)
    if max_duration is not None:
        query = query.filter(Activity.duration_minutes <= max_duration)

    if sort_by == "popularity":
        query = query.order_by(Activity.popularity_score.desc())
    elif sort_by == "cost_asc":
        query = query.order_by(Activity.estimated_cost.asc())
    elif sort_by == "cost_desc":
        query = query.order_by(Activity.estimated_cost.desc())
    elif sort_by == "duration":
        query = query.order_by(Activity.duration_minutes.asc())

    activities = query.all()

    # Robust Unicode, Non-ASCII & Wildcard Search Matching (Edge Cases 5.1 & 5.2)
    if search:
        search_norm = unaccent(search).lower().strip()
        filtered = []
        for act in activities:
            name_norm = unaccent(act.name or "").lower()
            desc_norm = unaccent(act.description or "").lower()
            if search_norm in name_norm or search_norm in desc_norm:
                filtered.append(act)
        activities = filtered

    return activities[offset: offset + limit]


@router.get("/{activity_id}", response_model=ActivityResponse, summary="Get activity details")
def get_activity(activity_id: str, db: Session = Depends(get_db)):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")
    return activity


@router.post("", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED, summary="Create new activity")
def create_activity(data: ActivityCreate, db: Session = Depends(get_db)):
    activity = Activity(**data.model_dump())
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity
