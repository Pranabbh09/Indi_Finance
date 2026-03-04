import requests
from config import get_settings


def get_news(query: str | None = None, page_size: int = 20) -> list[dict]:
    """Fetch latest market/stock news from NewsAPI."""
    settings = get_settings()
    api_key = settings.newsapi_key
    if not api_key:
        return []

    search_query = query.strip() if query else "Indian stock market NSE BSE NIFTY SENSEX"

    resp = requests.get(
        "https://newsapi.org/v2/everything",
        params={
            "q": search_query,
            "sortBy": "publishedAt",
            "language": "en",
            "pageSize": page_size,
            "apiKey": api_key,
        },
        timeout=10,
    )
    resp.raise_for_status()
    raw = resp.json()

    return [
        {
            "title": a.get("title") or "",
            "description": a.get("description") or "",
            "url": a.get("url") or "",
            "image": a.get("urlToImage"),
            "source": (a.get("source") or {}).get("name") or "Unknown",
            "published_at": a.get("publishedAt") or "",
        }
        for a in raw.get("articles", [])
        if a.get("title") and a.get("title") != "[Removed]"
    ]
