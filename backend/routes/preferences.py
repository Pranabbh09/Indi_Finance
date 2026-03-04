from fastapi import APIRouter, Depends, HTTPException
from middleware.auth import get_current_user
from services.watchlist import get_user_preferences, update_user_preferences
from models.schemas import UserPreferences, UserPreferencesUpdate

router = APIRouter()


@router.get("/preferences")
async def get_preferences(user: dict = Depends(get_current_user)):
    """Get user preferences. PROTECTED."""
    try:
        prefs = get_user_preferences(user["uid"])
        return UserPreferences(
            default_exchange=prefs.get("default_exchange", "NSE"),
            default_timeframe=prefs.get("default_timeframe", "1Y"),
            chart_type=prefs.get("chart_type", "candlestick"),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/preferences")
async def update_preferences(
    prefs: UserPreferencesUpdate,
    user: dict = Depends(get_current_user),
):
    """Update user preferences. PROTECTED."""
    try:
        updated = update_user_preferences(user["uid"], prefs.model_dump(exclude_none=True))
        return updated
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
