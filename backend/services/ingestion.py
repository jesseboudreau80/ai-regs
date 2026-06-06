"""RSS ingestion service — fetch, normalize, deduplicate, store."""
import logging
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import feedparser
from sqlalchemy.orm import Session

from backend.db.database import SessionLocal
from backend.db.models import NewsArticle, RssSource

logger = logging.getLogger(__name__)


def _parse_published(entry) -> datetime | None:
    for attr in ("published", "updated"):
        raw = getattr(entry, attr, None)
        if raw:
            try:
                return parsedate_to_datetime(raw).astimezone(timezone.utc).replace(tzinfo=None)
            except Exception:
                pass
    if hasattr(entry, "published_parsed") and entry.published_parsed:
        try:
            return datetime(*entry.published_parsed[:6])
        except Exception:
            pass
    return None


def _extract_summary(entry) -> str:
    for attr in ("summary", "description", "content"):
        val = getattr(entry, attr, None)
        if val:
            if isinstance(val, list):
                val = val[0].get("value", "") if val else ""
            import re
            clean = re.sub(r"<[^>]+>", " ", str(val)).strip()
            return clean[:400]
    return ""


def _passes_filter(entry, keyword_filter: str | None) -> bool:
    if not keyword_filter:
        return True
    keywords = [k.strip().lower() for k in keyword_filter.split(",")]
    text = (
        getattr(entry, "title", "")
        + " "
        + getattr(entry, "summary", "")
        + " "
        + getattr(entry, "description", "")
    ).lower()
    return any(k in text for k in keywords)


def ingest_source(source: RssSource, db: Session) -> int:
    try:
        feed = feedparser.parse(source.url)
    except Exception as exc:
        logger.warning("Feed fetch failed for %s: %s", source.name, exc)
        return 0

    added = 0
    for entry in feed.entries:
        url = getattr(entry, "link", None)
        if not url:
            continue
        if not _passes_filter(entry, source.keyword_filter):
            continue
        exists = db.query(NewsArticle).filter_by(url=url).first()
        if exists:
            continue
        article = NewsArticle(
            source_id=source.id,
            title=getattr(entry, "title", "(no title)"),
            url=url,
            published_at=_parse_published(entry),
            summary=_extract_summary(entry),
            jurisdiction=source.jurisdiction,
        )
        db.add(article)
        added += 1

    db.commit()
    return added


def ingest_all() -> None:
    db = SessionLocal()
    try:
        sources = db.query(RssSource).filter_by(active=True).all()
        total = 0
        for source in sources:
            n = ingest_source(source, db)
            logger.info("Ingested %d articles from %s", n, source.name)
            total += n
        logger.info("Ingestion complete: %d new articles", total)
    except Exception as exc:
        logger.error("Ingestion failed: %s", exc)
    finally:
        db.close()
