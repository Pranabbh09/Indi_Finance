from fastapi import APIRouter, HTTPException
from services.market_data import get_indices

router = APIRouter()


@router.get("/indices")
async def indices():
    """Get major Indian index quotes. PUBLIC — no auth required."""
    try:
        return get_indices()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
