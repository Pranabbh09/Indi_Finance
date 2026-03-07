from fastapi import APIRouter, Request, Query
from fastapi.responses import StreamingResponse
from services.price_manager import price_manager
from middleware.auth import get_current_user_from_query
import asyncio
import json

router = APIRouter()


async def price_event_generator(request: Request, symbols: list[str]):
    queue = await price_manager.subscribe()
    price_manager.add_symbols(symbols)

    try:
        # Send cached prices immediately for known symbols
        uncached = []
        for sym in symbols:
            if sym in price_manager.prices:
                yield f"event: price_update\ndata: {json.dumps(price_manager.prices[sym])}\n\n"
            else:
                uncached.append(sym)

        # Fetch uncached symbols right now so new additions show a price immediately
        if uncached:
            await price_manager.fetch_now(uncached)
            for sym in uncached:
                if sym in price_manager.prices:
                    yield f"event: price_update\ndata: {json.dumps(price_manager.prices[sym])}\n\n"

        yield f"event: market_status\ndata: {json.dumps(price_manager.get_market_status())}\n\n"

        while True:
            if await request.is_disconnected():
                break
            try:
                message = await asyncio.wait_for(queue.get(), timeout=35)
                yield message
            except asyncio.TimeoutError:
                yield "event: heartbeat\ndata: {}\n\n"
    finally:
        price_manager.unsubscribe(queue)


async def index_event_generator(request: Request):
    queue = await price_manager.subscribe_indices()

    try:
        for sym, data in price_manager.index_prices.items():
            yield f"event: index_update\ndata: {json.dumps(data)}\n\n"

        while True:
            if await request.is_disconnected():
                break
            try:
                message = await asyncio.wait_for(queue.get(), timeout=35)
                yield message
            except asyncio.TimeoutError:
                yield "event: heartbeat\ndata: {}\n\n"
    finally:
        price_manager.unsubscribe_indices(queue)


@router.get("/stream/prices")
async def stream_prices(
    request: Request,
    symbols: str = Query(..., description="Comma-separated symbols"),
    token: str = Query(..., description="JWT access token"),
):
    """PROTECTED SSE: Live stock prices. Requires JWT as query param."""
    user = await get_current_user_from_query(token=token)

    symbol_list = [s.strip() for s in symbols.split(",") if s.strip()]

    return StreamingResponse(
        price_event_generator(request, symbol_list),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/stream/indices")
async def stream_indices(request: Request):
    """PUBLIC SSE: Live index updates. No auth required."""
    return StreamingResponse(
        index_event_generator(request),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
