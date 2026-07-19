"""
AI content agent — generates blog posts 3x/day using Claude.

Post types:
  briefing   — daily round-up of recent regulatory news
  deep-dive  — analysis of a specific framework
  roundup    — multi-framework thematic or regional comparison
"""
import logging
import random
import re
from datetime import datetime, timezone, timedelta

from openai import OpenAI

from backend.core.config import settings
from backend.db.database import SessionLocal
from backend.db.models import BlogPost, Framework, NewsArticle, RssSource

logger = logging.getLogger(__name__)

BLOG_VOICE = """/no_think
You are the editorial voice of AI Regs, a premier AI regulatory intelligence platform.
Your writing is authoritative, precise, and actionable — read by compliance officers,
legal counsel, policy teams, and AI product leaders at Fortune 500 companies.

Style rules:
- Write for senior professionals who understand AI and law — no basic definitions
- Lead with the compliance implication, not the news event
- Use concrete specifics: dates, penalties, deadlines, jurisdictions
- Structure with ## H2 and ### H3 headers for scannability
- Bold key terms, deadlines, and penalties with **bold**
- Paragraphs are 2-4 sentences max
- Close with a "What to watch" or "Key takeaways" section
- Do NOT use phrases like "In conclusion", "It's worth noting", or "In today's landscape"
- Do NOT add a generic intro paragraph — start immediately with substance
"""


def _slugify(title: str) -> str:
    s = title.lower().strip()
    s = re.sub(r"[^\w\s-]", "", s)
    s = re.sub(r"[-\s]+", "-", s)
    s = s.strip("-")[:80]
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M")
    return f"{s}-{timestamp}"


def _first_paragraph(md: str) -> str:
    # Skip markdown headers, bold lines, list-item metadata, and short category tags
    _SKIP = re.compile(
        r'^(#|\*\*|-\s*(include|category|tag|this|the|write|title)|category[\s:])',
        re.I,
    )
    for line in md.splitlines():
        line = line.strip()
        if line and len(line) >= 50 and not _SKIP.match(line):
            clean = re.sub(r"[*_`]", "", line)
            return clean[:280]
    # fallback: strip all markdown symbols from first 280 chars
    return re.sub(r"[*_`#>-]", "", md).strip()[:280]


def _call_hermes(prompt: str, max_tokens: int = 1800) -> str:
    client = OpenAI(api_key=settings.hermes_key, base_url=f"{settings.hermes_url}/v1")
    resp = client.chat.completions.create(
        model=settings.hermes_model,
        max_tokens=max_tokens,
        messages=[
            {"role": "system", "content": BLOG_VOICE},
            {"role": "user",   "content": prompt},
        ],
    )
    return resp.choices[0].message.content.strip()


# ── Post generators ────────────────────────────────────────────────────────────

def generate_briefing(db) -> dict | None:
    cutoff = datetime.now(timezone.utc) - timedelta(hours=48)
    articles = (
        db.query(NewsArticle)
        .join(RssSource)
        .filter(NewsArticle.ingested_at >= cutoff.replace(tzinfo=None))
        .order_by(NewsArticle.published_at.desc().nullslast())
        .limit(12)
        .all()
    )
    if len(articles) < 3:
        logger.info("Not enough recent articles for briefing (%d found)", len(articles))
        return None

    article_block = "\n".join(
        f"- [{a.source.name}] {a.title}: {a.summary[:200]}"
        for a in articles
    )

    today = datetime.now(timezone.utc).strftime("%B %d, %Y")
    prompt = f"""
Write a regulatory intelligence briefing for {today}.

RECENT DEVELOPMENTS (last 48 hours):
{article_block}

The briefing should:
- Title: "AI Regulatory Briefing: [date or punchy theme]"
- 600-800 words
- Group items by theme (e.g., Federal Action, EU Developments, State & Local)
- Highlight any enforcement actions, new rule proposals, or compliance deadlines
- End with 3-5 "Key Takeaways" bullets for compliance teams
- Include the category tag: briefing
"""
    body = _call_hermes(prompt, max_tokens=1200)
    title_match = re.search(r"#\s+(.+)", body)
    title = title_match.group(1).strip() if title_match else f"AI Regulatory Briefing — {today}"

    return {
        "title": title,
        "body_md": body,
        "category": "briefing",
        "tags": ["regulatory-briefing", "ai-law", "compliance"],
    }


def generate_deep_dive(db) -> dict | None:
    # Pick a recently effective/important framework not yet covered in a recent deep-dive
    recent_slugs = {
        p.related_framework_id
        for p in db.query(BlogPost)
        .filter(BlogPost.category == "deep-dive")
        .filter(BlogPost.created_at >= datetime.now() - timedelta(days=14))
        .all()
    }

    candidates = (
        db.query(Framework)
        .filter(Framework.status.in_(["Enacted", "Pending"]))
        .filter(Framework.id.notin_(recent_slugs))
        .order_by(Framework.effective_date.desc().nullslast())
        .limit(20)
        .all()
    )
    if not candidates:
        return None

    fw = random.choice(candidates[:8])

    prompt = f"""
Write a compliance deep-dive on the following AI regulation.

FRAMEWORK DATA:
Name: {fw.name}
Jurisdiction: {fw.jurisdiction}
Region: {fw.region}
Category: {fw.category}
Status: {fw.status}
Effective Date: {fw.effective_date}
Compliance Deadline: {fw.compliance_deadline}
Applies To: {fw.applies_to}
Key Requirements: {fw.key_requirements}
Penalties: {fw.penalties}
Summary: {fw.summary}
Source: {fw.source_url}

The deep-dive should:
- Title: "[Framework Name]: What Compliance Teams Need to Know"
- 900-1200 words
- Sections: What It Covers | Who Is Affected | Key Obligations | Penalties & Enforcement | Action Checklist
- The Action Checklist should be 5-8 numbered items a compliance team can execute
- Be specific to this regulation — no generic AI governance advice
- Category tag: deep-dive
"""
    body = _call_hermes(prompt, max_tokens=1800)
    title_match = re.search(r"#\s+(.+)", body)
    title = title_match.group(1).strip() if title_match else f"{fw.name}: What Compliance Teams Need to Know"

    return {
        "title": title,
        "body_md": body,
        "category": "deep-dive",
        "tags": [fw.region.lower().replace(" ", "-"), fw.category.lower().replace(" / ", "-"), "compliance"],
        "related_framework_id": fw.id,
    }


def generate_roundup(db) -> dict | None:
    # Weighted toward US since primary audience is US-based
    region_pool = ["US Federal", "US Federal", "US State", "US State", "EU", "Asia-Pacific"]
    region = random.choice(region_pool)

    frameworks = (
        db.query(Framework)
        .filter(Framework.region == region)
        .filter(Framework.status.in_(["Enacted", "Pending", "Proposed"]))
        .order_by(Framework.effective_date.desc().nullslast())
        .limit(8)
        .all()
    )
    if len(frameworks) < 3:
        return None

    fw_block = "\n\n".join(
        f"**{fw.name}** ({fw.status}, {fw.effective_date})\n{fw.summary}\nPenalties: {fw.penalties}"
        for fw in frameworks
    )

    current_year = datetime.now(timezone.utc).year
    prompt = f"""
Write a jurisdiction roundup covering all active and pending AI regulations in: {region}

FRAMEWORKS TO COVER:
{fw_block}

The roundup should:
- Title: "AI Regulation in {region}: {current_year} Complete Guide" or similar compelling title using {current_year} as the year
- 1000-1400 words
- Open with the regulatory landscape overview for this jurisdiction
- Cover each framework with: status, effective date, who it affects, key penalty exposure
- Include a comparison table in markdown if helpful
- Close with: "What's Coming Next" — predictions for the next 6-12 months
- Category tag: roundup
"""
    body = _call_hermes(prompt, max_tokens=2000)
    title_match = re.search(r"#\s+(.+)", body)
    title = title_match.group(1).strip() if title_match else f"AI Regulation in {region}: {current_year} Complete Guide"

    return {
        "title": title,
        "body_md": body,
        "category": "roundup",
        "tags": [region.lower().replace(" ", "-"), "ai-law", "regulatory-landscape"],
    }


# ── Main entry points ──────────────────────────────────────────────────────────

POST_GENERATORS = [generate_briefing, generate_deep_dive, generate_roundup]


def _save_post(db, post_data: dict) -> BlogPost:
    slug = _slugify(post_data["title"])
    post = BlogPost(
        slug=slug,
        title=post_data["title"],
        excerpt=_first_paragraph(post_data["body_md"]),
        body_md=post_data["body_md"],
        category=post_data["category"],
        tags=post_data.get("tags", []),
        ai_generated=True,
        status="published",
        related_framework_id=post_data.get("related_framework_id"),
        published_at=datetime.now(timezone.utc).replace(tzinfo=None),
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    logger.info("Published blog post: [%s] %s", post.category, post.title)
    return post


def run_briefing() -> None:
    if not settings.hermes_key:
        logger.warning("ANTHROPIC_API_KEY not set — skipping content agent")
        return
    db = SessionLocal()
    try:
        data = generate_briefing(db)
        if data:
            _save_post(db, data)
    except Exception as exc:
        logger.error("Briefing generation failed: %s", exc)
    finally:
        db.close()


def run_deep_dive() -> None:
    if not settings.hermes_key:
        return
    db = SessionLocal()
    try:
        data = generate_deep_dive(db)
        if data:
            _save_post(db, data)
    except Exception as exc:
        logger.error("Deep-dive generation failed: %s", exc)
    finally:
        db.close()


def run_roundup() -> None:
    if not settings.hermes_key:
        return
    db = SessionLocal()
    try:
        data = generate_roundup(db)
        if data:
            _save_post(db, data)
    except Exception as exc:
        logger.error("Roundup generation failed: %s", exc)
    finally:
        db.close()


def run_all() -> None:
    """Run all three post types — used for initial seeding."""
    for fn in POST_GENERATORS:
        db = SessionLocal()
        try:
            data = fn(db)
            if data:
                _save_post(db, data)
        except Exception as exc:
            logger.error("%s failed: %s", fn.__name__, exc)
        finally:
            db.close()
