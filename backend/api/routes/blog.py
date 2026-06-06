from typing import Optional
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.db.database import get_db
from backend.db.models import BlogPost

router = APIRouter(prefix="/blog", tags=["blog"])


class BlogPostSummary(BaseModel):
    id: int
    slug: str
    title: str
    excerpt: str
    category: str
    tags: Optional[list[str]]
    ai_generated: bool
    published_at: Optional[datetime]
    related_framework_id: Optional[str]

    model_config = {"from_attributes": True}


class BlogPostFull(BlogPostSummary):
    body_md: str


@router.get("", response_model=list[BlogPostSummary])
def list_posts(
    category: Optional[str] = Query(None),
    limit: int = Query(20, le=100),
    offset: int = Query(0),
    db: Session = Depends(get_db),
):
    q = db.query(BlogPost).filter(BlogPost.status == "published")
    if category:
        q = q.filter(BlogPost.category == category)
    posts = q.order_by(BlogPost.published_at.desc().nullslast()).limit(limit).offset(offset).all()
    return posts


@router.get("/{slug}", response_model=BlogPostFull)
def get_post(slug: str, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.slug == slug, BlogPost.status == "published").first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post
