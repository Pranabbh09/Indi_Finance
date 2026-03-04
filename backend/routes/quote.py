from fastapi import APIRouter, HTTPException, Query
from services.market_data import get_quote

router = APIRouter()


@router.get("/quote")
async def quote(symbol: str = Query(..., description="Stock symbol (e.g. RELIANCE.NS)")):
    """Get full stock quote with fundamentals. PUBLIC — no auth required."""
    try:
        return get_quote(symbol)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
