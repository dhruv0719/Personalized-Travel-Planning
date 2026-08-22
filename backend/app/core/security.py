import uuid
from typing import Optional, Dict, Any
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from app.core.config import settings

security_scheme = HTTPBearer(auto_error=False)


def get_current_user_id(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
) -> uuid.UUID:
    """
    Extracts and validates the authenticated user ID.
    Supports:
    1. Valid Supabase Auth JWT Bearer token
    2. Fallback mock development user when ALLOW_DEV_AUTH=True or token is 'dev-token'
    """
    # 1. Check if Bearer token is provided
    if credentials:
        token = credentials.credentials
        
        # Fast local dev bypass token
        if settings.ALLOW_DEV_AUTH and (token in ["dev-token", "demo-token", "mock-token"]):
            return uuid.UUID(settings.DEV_USER_ID)
            
        # Supabase JWT Secret validation if configured
        if settings.SUPABASE_JWT_SECRET:
            try:
                payload = jwt.decode(
                    token,
                    settings.SUPABASE_JWT_SECRET,
                    algorithms=["HS256"],
                    audience="authenticated"
                )
                user_id: str = payload.get("sub")
                if user_id:
                    return uuid.UUID(user_id)
            except JWTError:
                # If secret fails, or if decoding without verification in dev mode
                pass

        # Try extracting sub from unverified claims if in dev mode
        if settings.ALLOW_DEV_AUTH:
            try:
                unverified_claims = jwt.get_unverified_claims(token)
                sub = unverified_claims.get("sub")
                if sub:
                    return uuid.UUID(sub)
            except Exception:
                pass

    # 2. If dev auth is allowed and no valid token was processed, fallback to default dev user
    if settings.ALLOW_DEV_AUTH:
        return uuid.UUID(settings.DEV_USER_ID)

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or missing Authorization header",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_optional_user_id(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
) -> Optional[uuid.UUID]:
    """
    Optional user ID extraction for public routes that can provide customized views if logged in.
    """
    if not credentials:
        return None
    try:
        return get_current_user_id(credentials)
    except HTTPException:
        return None
