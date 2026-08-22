import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.profile import Profile
from app.core.security import get_current_user_id
from app.core.config import settings
from app.schemas.profile import ProfileResponse, ProfileUpdate

router = APIRouter(prefix="/profiles", tags=["Profiles"])


@router.get("/me", response_model=ProfileResponse, summary="Get current user's profile")
def get_my_profile(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    profile = db.query(Profile).filter(Profile.id == str(user_id)).first()
    if not profile:
        # If running with dev user and not seeded, auto-create profile
        profile = Profile(
            id=str(user_id),
            full_name=settings.DEV_USER_NAME,
            email=settings.DEV_USER_EMAIL,
            city="San Francisco",
            country="United States",
            avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80"
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return profile


@router.patch("/me", response_model=ProfileResponse, summary="Update current user's profile")
def update_my_profile(
    data: ProfileUpdate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    profile = db.query(Profile).filter(Profile.id == str(user_id)).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return profile
