"""RSS ingestion service — fetch, normalize, deduplicate, AI-score, store.

Only articles with AI relevance score >= RELEVANCE_THRESHOLD are stored.
"""
import json
import logging
import re
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import feedparser
from openai import OpenAI
from sqlalchemy.orm import Session

from backend.core.config import settings
from backend.db.database import SessionLocal
from backend.db.models import NewsArticle, RssSource

logger = logging.getLogger(__name__)

RELEVANCE_THRESHOLD = 0.75

_SCORE_SYSTEM = """/no_think
You are a relevance classifier for an AI regulatory intelligence platform.
Your only job is to decide whether a given article is about AI governance,
AI regulation, AI policy, AI law, AI compliance, or AI enforcement.
Respond ONLY with a raw JSON object — no prose, no markdown, no code fences."""

_SCORE_PROMPT = """\
Rate how relevant this article is to AI regulation, AI governance, AI policy, or AI compliance law.

Title: {title}
Summary: {summary}

Return ONLY this JSON (no code fences, no extra text):
{{"score": 0.0, "reason": "one sentence"}}

Replace 0.0 with your score:
- 0.9-1.0: Directly about AI law, regulation, enforcement, or compliance deadline
- 0.7-0.89: AI governance, AI policy, AI standards, AI risk frameworks
- 0.5-0.69: Tangentially mentions AI in a broader tech/privacy/data context
- 0.0-0.49: Not about AI regulation"""


def _score_relevance(title: str, summary: str) -> tuple[float, str]:
    """Call Hermes to score article relevance. Returns (score, reason)."""
    try:
        client = OpenAI(
            api_key=settings.hermes_key,
            base_url=f"{settings.hermes_url}/v1",
        )
        resp = client.chat.completions.create(
            model=settings.hermes_model,
            max_tokens=400,
            temperature=0,
            messages=[
                {"role": "system", "content": _SCORE_SYSTEM},
                {"role": "user", "content": _SCORE_PROMPT.format(
                    title=title[:200],
                    summary=summary[:300],
                )},
            ],
        )
        raw = resp.choices[0].message.content.strip()
        # Try to parse the JSON object; fall back to score-only regex on failure
        clean = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw, flags=re.MULTILINE).strip()
        try:
            data = json.loads(clean)
            score = float(data.get("score", 0.0))
            reason = str(data.get("reason", ""))
        except (json.JSONDecodeError, ValueError):
            # Malformed JSON (e.g. unescaped quote in reason): extract score field directly
            sm = re.search(r'"score"\s*:\s*([0-9.]+)', raw)
            rm = re.search(r'"reason"\s*:\s*"([^"]*)', raw)
            if sm:
                score = float(sm.group(1))
                reason = rm.group(1) if rm else ""
            else:
                raise
        return max(0.0, min(1.0, score)), reason
    except Exception as exc:
        logger.warning("Relevance scoring failed for '%s': %s", title[:60], exc)
        # On error, default to 0.0 so we don't ingest noise
        return 0.0, f"scoring error: {exc}"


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
            clean = re.sub(r"<[^>]+>", " ", str(val)).strip()
            return clean[:400]
    return ""


def _passes_keyword_filter(entry, keyword_filter: str | None) -> bool:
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
    skipped_filter = 0
    skipped_relevance = 0

    for entry in feed.entries:
        url = getattr(entry, "link", None)
        if not url:
            continue

        if not _passes_keyword_filter(entry, source.keyword_filter):
            skipped_filter += 1
            continue

        exists = db.query(NewsArticle).filter_by(url=url).first()
        if exists:
            continue

        title = getattr(entry, "title", "(no title)")
        summary = _extract_summary(entry)

        score, reason = _score_relevance(title, summary)

        if score < RELEVANCE_THRESHOLD:
            skipped_relevance += 1
            logger.debug(
                "Skipped (score=%.2f): %s — %s", score, title[:60], reason
            )
            continue

        article = NewsArticle(
            source_id=source.id,
            title=title,
            url=url,
            published_at=_parse_published(entry),
            summary=summary,
            jurisdiction=source.jurisdiction,
            relevance_score=score,
            relevance_reason=reason,
        )
        db.add(article)
        added += 1

    db.commit()

    logger.info(
        "%s: +%d stored | %d failed keyword filter | %d failed AI relevance (threshold=%.2f)",
        source.name, added, skipped_filter, skipped_relevance, RELEVANCE_THRESHOLD,
    )
    return added


def ingest_all() -> None:
    db = SessionLocal()
    try:
        sources = db.query(RssSource).filter_by(active=True).all()
        total = 0
        for source in sources:
            n = ingest_source(source, db)
            total += n
        logger.info("Ingestion complete: %d new articles", total)
    except Exception as exc:
        logger.error("Ingestion failed: %s", exc)
    finally:
        db.close()
