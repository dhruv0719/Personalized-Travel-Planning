from typing import List, Optional
from sqlalchemy.orm import Session
from app.db.models.city import City
from app.db.models.activity import Activity
from app.schemas.city import CityResponse
from app.schemas.activity import ActivityResponse


class RecommendationService:
    @staticmethod
    def get_recommended_cities(
        db: Session,
        region: Optional[str] = None,
        max_cost_index: Optional[float] = None,
        limit: int = 6
    ) -> List[CityResponse]:
        query = db.query(City)
        if region:
            query = query.filter(City.region.ilike(f"%{region}%"))
        if max_cost_index:
            query = query.filter(City.cost_index <= max_cost_index)

        # Order by popularity score descending
        cities = query.order_by(City.popularity_score.desc()).limit(limit).all()
        return [CityResponse.model_validate(c) for c in cities]

    @staticmethod
    def get_recommended_activities(
        db: Session,
        city_id: Optional[str] = None,
        category: Optional[str] = None,
        max_budget: Optional[float] = None,
        limit: int = 8
    ) -> List[ActivityResponse]:
        query = db.query(Activity)
        if city_id:
            query = query.filter(Activity.city_id == city_id)
        if category:
            query = query.filter(Activity.category.ilike(f"%{category}%"))
        if max_budget:
            query = query.filter(Activity.estimated_cost <= max_budget)

        activities = query.order_by(Activity.popularity_score.desc()).limit(limit).all()
        return [ActivityResponse.model_validate(a) for a in activities]
