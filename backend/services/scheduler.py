import logging
import os
import threading
from apscheduler.schedulers.background import BackgroundScheduler

from backend.services.ingestion import ingest_all
from backend.services.content_agent import run_briefing, run_deep_dive, run_roundup

logger = logging.getLogger(__name__)

_scheduler = BackgroundScheduler()


def start():
    # RSS ingestion every 6 hours
    _scheduler.add_job(ingest_all, "interval", hours=6, id="rss_ingest", replace_existing=True)

    # Content agent — briefing at 8am, deep-dive at 1pm, roundup at 6pm.
    # PAUSED 2026-12-29 (D-403): these jobs publish AI-written posts straight to the
    # public site with no review. They stay off until a review step exists; set
    # AIREGS_AUTOPUBLISH=1 in the service environment to turn them back on.
    autopublish = os.environ.get("AIREGS_AUTOPUBLISH") == "1"
    if autopublish:
        _scheduler.add_job(run_briefing,  "cron", hour=8,  minute=0, id="blog_briefing",  replace_existing=True)
        _scheduler.add_job(run_deep_dive, "cron", hour=13, minute=0, id="blog_deep_dive", replace_existing=True)
        _scheduler.add_job(run_roundup,   "cron", hour=18, minute=0, id="blog_roundup",   replace_existing=True)

    _scheduler.start()
    logger.info("Scheduler started — RSS every 6h, blog auto-publish %s",
                "ON (8am/1pm/6pm)" if autopublish else "PAUSED")

    # Seed on startup in background — AI scoring makes this slow; don't block uvicorn
    threading.Thread(target=ingest_all, daemon=True, name="startup-ingest").start()


def stop():
    if _scheduler.running:
        _scheduler.shutdown(wait=False)
