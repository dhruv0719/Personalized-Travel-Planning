import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Numeric, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class Activity(Base):
    __tablename__ = "activities"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    city_id = Column(String(36), ForeignKey("cities.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(160), nullable=False, index=True)
    description = Column(Text, nullable=True)
    category = Column(String(80), nullable=False, index=True)  # Sightseeing, Food, Adventure, Culture, Shopping, Nature, Entertainment, Relaxation
    image_url = Column(Text, nullable=True)
    duration_minutes = Column(Integer, nullable=True, default=120)
    estimated_cost = Column(Numeric(12, 2), nullable=False, default=0.0)
    popularity_score = Column(Numeric(5, 2), nullable=True, default=85.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    city = relationship("City", back_populates="activities")
    itinerary_items = relationship("ItineraryItem", back_populates="activity")
