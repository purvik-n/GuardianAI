import time
import datetime
import feedparser
from fastapi import APIRouter

router = APIRouter(prefix="/api/news", tags=["News"])

# ─── Simple in-memory cache (no Redis needed) ────────────────────────────────
_cache: dict = {"data": [], "fetched_at": 0}
CACHE_TTL_SECONDS = 30 * 60  # 30 minutes

FEEDS = [
    {"url": "https://feeds.feedburner.com/TheHackersNews", "source": "The Hacker News"},
    {"url": "https://www.bleepingcomputer.com/feed/",      "source": "Bleeping Computer"},
    {"url": "https://www.darkreading.com/rss_simple.asp",  "source": "Dark Reading"},
]

def _parse_feeds() -> list[dict]:
    articles = []
    for feed_meta in FEEDS:
        try:
            feed = feedparser.parse(feed_meta["url"])
            entries = feed.entries[:5]  # top 5 per source
            for entry in entries:
                # Normalise published date
                published = ""
                if hasattr(entry, "published_parsed") and entry.published_parsed:
                    published = datetime.datetime(*entry.published_parsed[:6]).isoformat()
                elif hasattr(entry, "updated_parsed") and entry.updated_parsed:
                    published = datetime.datetime(*entry.updated_parsed[:6]).isoformat()

                # Strip HTML from summary
                raw_summary = getattr(entry, "summary", "") or ""
                # Basic HTML tag strip — no external libs needed
                import re
                clean_summary = re.sub(r"<[^>]+>", "", raw_summary).strip()
                clean_summary = clean_summary[:300] + ("..." if len(clean_summary) > 300 else "")

                articles.append({
                    "title":     getattr(entry, "title", "No title"),
                    "source":    feed_meta["source"],
                    "url":       getattr(entry, "link", "#"),
                    "published": published,
                    "summary":   clean_summary,
                })
        except Exception as exc:
            # Fail gracefully — don't crash the whole endpoint
            print(f"[NEWS] Failed to parse feed {feed_meta['source']}: {exc}")

    return articles


@router.get("/feed")
async def get_news_feed():
    now = time.time()
    if _cache["data"] and (now - _cache["fetched_at"]) < CACHE_TTL_SECONDS:
        return {"status": "success", "cached": True, "data": _cache["data"]}

    articles = _parse_feeds()
    _cache["data"] = articles
    _cache["fetched_at"] = now

    return {"status": "success", "cached": False, "data": articles}
