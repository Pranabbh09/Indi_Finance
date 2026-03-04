from fastapi import APIRouter, Query
from services.news import get_news

router = APIRouter()


@router.get("/news")
def fetch_news(
    q: str = Query(None, description="Optional search query (e.g. company name)"),
    page_size: int = Query(20, ge=1, le=50),
):
    """Get latest Indian stock market news directly from NewsAPI."""
    return get_news(query=q, page_size=page_size)
