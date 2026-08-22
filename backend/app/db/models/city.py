import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Numeric, DateTime
from sqlalchemy.orm import relationship
from app.db.database import Base


class City(Base):
    __tablename__ = "cities"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(120), nullable=False, index=True)
    country = Column(String(120), nullable=False, index=True)
    region = Column(String(120), nullable=True, index=True)
    description = Column(Text, nullable=True)
    image_url = Column(Text, nullable=True)
    cost_index = Column(Numeric(5, 2), nullable=True, default=50.0)
    popularity_score = Column(Numeric(5, 2), nullable=True, default=80.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    activities = relationship("Activity", back_populates="city", cascade="all, delete-orphan")
    trip_stops = relationship("TripStop", back_populates="city")
