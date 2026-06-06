import logging
from apscheduler.schedulers.background import BackgroundScheduler

from backend.services.ingestion import ingest_all

logger = logging.getLogger(__name__)

_scheduler = BackgroundScheduler()


def start():
    _scheduler.add_job(ingest_all, "interval", hours=6, id="rss_ingest", replace_existing=True)
    _scheduler.start()
    logger.info("Scheduler started — RSS ingestion every 6 hours")
    ingest_all()


def stop():
    if _scheduler.running:
        _scheduler.shutdown(wait=False)
