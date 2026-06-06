"""Seed frameworks table from the static JSON file and populate default RSS sources."""
import json
import sys
import os
from datetime import date
from pathlib import Path

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

from backend.db.database import SessionLocal
from backend.db.models import Framework, RssSource

FRAMEWORKS_JSON = (
    Path(__file__).parent.parent.parent / "frontend" / "data" / "frameworks.json"
)

RSS_SOURCES = [
    {
        "name": "Federal Register",
        "url": "https://www.federalregister.gov/documents/search.rss?conditions[term]=artificial+intelligence",
        "jurisdiction": "US Federal",
        "keyword_filter": None,
    },
    {
        "name": "EUR-Lex",
        "url": "https://eur-lex.europa.eu/rss/whats-new-in-eur-lex.xml",
        "jurisdiction": "EU",
        "keyword_filter": "artificial intelligence",
    },
    {
        "name": "NIST",
        "url": "https://www.nist.gov/news-events/news/rss.xml",
        "jurisdiction": "US Federal",
        "keyword_filter": "AI,artificial intelligence,machine learning",
    },
    {
        "name": "FTC",
        "url": "https://www.ftc.gov/feeds/press-release-rss.xml",
        "jurisdiction": "US Federal",
        "keyword_filter": "AI,artificial intelligence,algorithm",
    },
    {
        "name": "NCSL",
        "url": "https://www.ncsl.org/rss/newsroom.rss",
        "jurisdiction": "US State",
        "keyword_filter": "artificial intelligence,AI legislation",
    },
]


def _parse_date(val: str | None) -> date | None:
    if not val:
        return None
    try:
        return date.fromisoformat(val)
    except ValueError:
        return None


def seed():
    db = SessionLocal()
    try:
        existing = db.query(Framework).count()
        if existing == 0:
            with open(FRAMEWORKS_JSON) as f:
                data = json.load(f)
            for item in data:
                fw = Framework(
                    id=item["id"],
                    name=item["name"],
                    jurisdiction=item["jurisdiction"],
                    region=item["region"],
                    category=item["category"],
                    status=item["status"],
                    effective_date=_parse_date(item.get("effectiveDate")),
                    compliance_deadline=_parse_date(item.get("complianceDeadline")),
                    applies_to=item.get("appliesTo", ""),
                    key_requirements=item.get("keyRequirements", ""),
                    penalties=item.get("penalties", ""),
                    summary=item.get("summary", ""),
                    source_url=item.get("sourceUrl", ""),
                    last_updated=_parse_date(item.get("lastUpdated")),
                    tags=item.get("tags", []),
                )
                db.add(fw)
            db.commit()
            print(f"Seeded {len(data)} frameworks")
        else:
            print(f"Frameworks table already has {existing} rows, skipping")

        for src in RSS_SOURCES:
            exists = db.query(RssSource).filter_by(name=src["name"]).first()
            if not exists:
                db.add(RssSource(**src))
        db.commit()
        print(f"RSS sources ensured ({len(RSS_SOURCES)} total)")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
