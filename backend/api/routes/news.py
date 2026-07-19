from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from backend.db.database import get_db
from backend.db.models import NewsArticle, RssSource

router = APIRouter(prefix="/news", tags=["news"])


class NewsArticleOut(BaseModel):
    id: int
    title: str
    url: str
    publishedAt: Optional[datetime]
    summary: str
    jurisdiction: str
    source: str
    relevanceScore: Optional[float]
    relevanceReason: Optional[str]

    model_config = {"from_attributes": True}


def _to_out(article: NewsArticle) -> NewsArticleOut:
    return NewsArticleOut(
        id=article.id,
        title=article.title,
        url=article.url,
        publishedAt=article.published_at,
        summary=article.summary,
        jurisdiction=article.jurisdiction,
        source=article.source.name if article.source else "",
        relevanceScore=article.relevance_score,
        relevanceReason=article.relevance_reason,
    )


@router.get("", response_model=list[NewsArticleOut])
def list_news(
    jurisdiction: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
    db: Session = Depends(get_db),
):
    query = (
        db.query(NewsArticle)
        .join(RssSource)
        .filter(RssSource.active == True)  # noqa: E712
    )
    if jurisdiction:
        query = query.filter(NewsArticle.jurisdiction == jurisdiction)
    if source:
        query = query.filter(RssSource.name == source)
    if q:
        like = f"%{q}%"
        query = query.filter(NewsArticle.title.ilike(like) | NewsArticle.summary.ilike(like))
    articles = (
        query.order_by(NewsArticle.published_at.desc().nullslast())
        .limit(limit)
        .offset(offset)
        .all()
    )
    return [_to_out(a) for a in articles]


@router.get("/top", response_model=list[NewsArticleOut])
def top_news(db: Session = Depends(get_db)):
    articles = (
        db.query(NewsArticle)
        .join(RssSource)
        .filter(RssSource.active == True)  # noqa: E712
        .order_by(NewsArticle.published_at.desc().nullslast())
        .limit(5)
        .all()
    )
    return [_to_out(a) for a in articles]
