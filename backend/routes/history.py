from fastapi import APIRouter, HTTPException, Query
from services.market_data import get_history

router = APIRouter()


@router.get("/history")
async def history(
    symbol: str = Query(..., description="Stock symbol (e.g. RELIANCE.NS)"),
    period: str = Query("1y", description="Period (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, max)"),
    interval: str = Query("1d", description="Interval (1m, 5m, 15m, 1h, 1d, 1wk, 1mo)"),
):
    """Get historical OHLCV data. PUBLIC — no auth required."""
    try:
        return get_history(symbol, period, interval)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
