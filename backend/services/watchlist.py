from firebase_admin import firestore
from models.schemas import WatchlistItem, WatchlistAddRequest
from typing import List
from datetime import datetime, timezone


def _get_db():
    return firestore.client(database_id='firebase')


def get_watchlist(user_id: str) -> List[WatchlistItem]:
    """Get all watchlist items for a user."""
    db = _get_db()
    docs = (
        db.collection("users")
        .document(user_id)
        .collection("watchlist")
        .order_by("sort_order")
        .stream()
    )

    items = []
    for doc in docs:
        data = doc.to_dict()
        items.append(WatchlistItem(
            id=doc.id,
            symbol=data["symbol"],
            display_name=data.get("display_name"),
            exchange=data.get("exchange", "NSE"),
            added_at=data.get("added_at"),
            sort_order=data.get("sort_order", 0),
        ))
    return items


def add_to_watchlist(user_id: str, item: WatchlistAddRequest) -> WatchlistItem:
    """Add a stock to user's watchlist."""
    db = _get_db()
    now = datetime.now(timezone.utc).isoformat()

    doc_data = {
        "symbol": item.symbol,
        "display_name": item.display_name,
        "exchange": item.exchange,
        "added_at": now,
        "sort_order": 0,
    }

    doc_ref = (
        db.collection("users")
        .document(user_id)
        .collection("watchlist")
        .document()
    )
    doc_ref.set(doc_data)

    return WatchlistItem(
        id=doc_ref.id,
        symbol=item.symbol,
        display_name=item.display_name,
        exchange=item.exchange,
        added_at=now,
        sort_order=0,
    )


def remove_from_watchlist(user_id: str, symbol: str) -> bool:
    """Remove a stock from user's watchlist."""
    db = _get_db()
    docs = (
        db.collection("users")
        .document(user_id)
        .collection("watchlist")
        .where("symbol", "==", symbol)
        .stream()
    )

    deleted = False
    for doc in docs:
        doc.reference.delete()
        deleted = True
    return deleted


def is_in_watchlist(user_id: str, symbol: str) -> bool:
    """Check if a stock is in user's watchlist."""
    db = _get_db()
    docs = (
        db.collection("users")
        .document(user_id)
        .collection("watchlist")
        .where("symbol", "==", symbol)
        .limit(1)
        .stream()
    )
    return any(True for _ in docs)


def get_user_preferences(user_id: str) -> dict:
    """Get user preferences."""
    db = _get_db()
    doc = db.collection("users").document(user_id).collection("settings").document("preferences").get()

    if doc.exists:
        return doc.to_dict()
    return {"default_exchange": "NSE", "default_timeframe": "1Y", "chart_type": "candlestick"}


def update_user_preferences(user_id: str, prefs: dict) -> dict:
    """Update user preferences."""
    db = _get_db()
    update_data = {k: v for k, v in prefs.items() if v is not None}

    doc_ref = db.collection("users").document(user_id).collection("settings").document("preferences")
    doc_ref.set(update_data, merge=True)

    return {**get_user_preferences(user_id), **update_data}
