import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Numeric, Integer, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class TripStop(Base):
    __tablename__ = "trip_stops"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    trip_id = Column(String(36), ForeignKey("trips.id", ondelete="CASCADE"), nullable=False, index=True)
    city_id = Column(String(36), ForeignKey("cities.id", ondelete="RESTRICT"), nullable=False, index=True)
    arrival_date = Column(Date, nullable=False)
    departure_date = Column(Date, nullable=False)
    order_index = Column(Integer, nullable=False, default=1)
    budget = Column(Numeric(12, 2), nullable=False, default=0.0)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    trip = relationship("Trip", back_populates="stops")
    city = relationship("City", back_populates="trip_stops")
    itinerary_items = relationship("ItineraryItem", back_populates="trip_stop", order_by="ItineraryItem.order_index", cascade="all, delete-orphan")
