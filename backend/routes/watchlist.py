from fastapi import APIRouter, Depends, HTTPException
from middleware.auth import get_current_user
from services.watchlist import (
    get_watchlist, add_to_watchlist, remove_from_watchlist, is_in_watchlist
)
from models.schemas import WatchlistAddRequest, WatchlistResponse

router = APIRouter()


@router.get("/watchlist")
async def list_watchlist(user: dict = Depends(get_current_user)):
    """Get authenticated user's watchlist. PROTECTED."""
    try:
        items = get_watchlist(user["uid"])
        return WatchlistResponse(items=items, count=len(items))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/watchlist")
async def add_watchlist_item(
    item: WatchlistAddRequest,
    user: dict = Depends(get_current_user),
):
    """Add stock to authenticated user's watchlist. PROTECTED."""
    try:
        if is_in_watchlist(user["uid"], item.symbol):
            raise HTTPException(status_code=409, detail="Symbol already in watchlist")
        result = add_to_watchlist(user["uid"], item)
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/watchlist/{symbol}")
async def remove_watchlist_item(
    symbol: str,
    user: dict = Depends(get_current_user),
):
    """Remove stock from authenticated user's watchlist. PROTECTED."""
    try:
        success = remove_from_watchlist(user["uid"], symbol)
        if not success:
            raise HTTPException(status_code=404, detail="Symbol not in watchlist")
        return {"message": f"{symbol} removed from watchlist"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/watchlist/check/{symbol}")
async def check_watchlist(
    symbol: str,
    user: dict = Depends(get_current_user),
):
    """Check if a stock is in user's watchlist. PROTECTED."""
    try:
        exists = is_in_watchlist(user["uid"], symbol)
        return {"symbol": symbol, "in_watchlist": exists}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
