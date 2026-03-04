from fastapi import APIRouter, HTTPException, Query
from services.market_data import search_stocks

router = APIRouter()


@router.get("/search")
async def search(q: str = Query(..., description="Search query")):
    """Search for Indian stocks. PUBLIC — no auth required."""
    try:
        return search_stocks(q)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
