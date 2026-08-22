import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.db.database import get_db
from app.db.models.community import CommunityPost
from app.core.security import get_current_user_id
from app.schemas.community import CommunityPostCreate, CommunityPostUpdate, CommunityPostResponse
from app.core.sanitizer import sanitize_text

router = APIRouter(prefix="/community", tags=["Community Hub"])


@router.get("/posts", response_model=List[CommunityPostResponse], summary="List community travel posts")
def list_posts(
    search: Optional[str] = Query(None, description="Search post title or content"),
    sort_by: str = Query("latest", description="Sort by: latest, popular"),
    limit: int = Query(30, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(CommunityPost).options(joinedload(CommunityPost.author))

    if search:
        query = query.filter(
            (CommunityPost.title.ilike(f"%{search}%")) | (CommunityPost.content.ilike(f"%{search}%"))
        )

    if sort_by == "popular":
        query = query.order_by(CommunityPost.likes_count.desc(), CommunityPost.created_at.desc())
    else:
        query = query.order_by(CommunityPost.created_at.desc())

    return query.offset(offset).limit(limit).all()


@router.post("/posts", response_model=CommunityPostResponse, status_code=status.HTTP_201_CREATED, summary="Create a new community travel story")
def create_post(
    data: CommunityPostCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    post = CommunityPost(
        user_id=str(user_id),
        trip_id=data.trip_id,
        title=sanitize_text(data.title) or "Travel Story",
        content=sanitize_text(data.content) or "",
        image_url=data.image_url,
        likes_count=0
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


@router.get("/posts/{post_id}", response_model=CommunityPostResponse, summary="Get single community post")
def get_post(post_id: str, db: Session = Depends(get_db)):
    post = db.query(CommunityPost).options(joinedload(CommunityPost.author)).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return post


@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete own community post")
def delete_post(
    post_id: str,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    if post.user_id != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Ownership check failed: you can only delete your own posts")

    db.delete(post)
    db.commit()
    return None


@router.post("/posts/{post_id}/like", summary="Like a community post")
def like_post(post_id: str, db: Session = Depends(get_db)):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    post.likes_count += 1
    db.commit()
    return {"likes_count": post.likes_count}

