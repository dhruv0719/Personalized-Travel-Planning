import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models.profile import Profile
from app.core.security import get_current_user_id
from app.core.config import settings
from app.schemas.profile import ProfileResponse, ProfileCreate

router = APIRouter(prefix="/auth", tags=["Authentication & Dev Helpers"])


@router.get("/dev-token", summary="Generate a quick dev token for local testing")
def get_dev_token():
    """Returns demo bearer credentials for instant frontend development."""
    return {
        "access_token": "dev-token",
        "token_type": "bearer",
        "user_id": settings.DEV_USER_ID,
        "email": settings.DEV_USER_EMAIL,
        "name": settings.DEV_USER_NAME
    }


@router.post("/sync-profile", response_model=ProfileResponse, summary="Sync or create profile for authenticated user")
def sync_profile(
    data: ProfileCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    """Ensures a profile row exists in the database for the Supabase Auth user ID."""
    profile = db.query(Profile).filter(Profile.id == str(user_id)).first()
    if not profile:
        profile = Profile(
            id=str(user_id),
            full_name=data.full_name,
            email=data.email,
            phone=data.phone,
            city=data.city,
            country=data.country,
            avatar_url=data.avatar_url or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80"
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile
