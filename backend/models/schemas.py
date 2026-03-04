from pydantic import BaseModel
from typing import Optional, List, Union
from datetime import datetime


# --- Market Data Models ---

class StockQuote(BaseModel):
    symbol: str
    name: str
    exchange: str
    price: float
    previous_close: float
    change: float
    change_percent: float
    day_high: float
    day_low: float
    open: float
    volume: int
    market_cap: Optional[float] = None
    pe_ratio: Optional[float] = None
    year_high: Optional[float] = None
    year_low: Optional[float] = None
    dividend_yield: Optional[float] = None
    eps: Optional[float] = None
    sector: Optional[str] = None
    industry: Optional[str] = None


class OHLCV(BaseModel):
    time: Union[str, int]
    open: float
    high: float
    low: float
    close: float
    volume: int


class SearchResult(BaseModel):
    symbol: str
    name: str
    exchange: str
    type: str


class IndexQuote(BaseModel):
    symbol: str
    name: str
    value: float
    change: float
    change_percent: float


class PriceUpdate(BaseModel):
    symbol: str
    price: float
    change: float
    change_percent: float
    volume: int
    day_high: float
    day_low: float
    timestamp: int


class MarketStatus(BaseModel):
    is_open: bool
    next_event: str


# --- Watchlist Models ---

class WatchlistItem(BaseModel):
    id: str
    symbol: str
    display_name: Optional[str] = None
    exchange: str = "NSE"
    added_at: Optional[datetime] = None
    sort_order: int = 0


class WatchlistAddRequest(BaseModel):
    symbol: str
    display_name: Optional[str] = None
    exchange: str = "NSE"


class WatchlistResponse(BaseModel):
    items: List[WatchlistItem]
    count: int


# --- User Preferences Models ---

class UserPreferences(BaseModel):
    default_exchange: str = "NSE"
    default_timeframe: str = "1Y"
    chart_type: str = "candlestick"


class UserPreferencesUpdate(BaseModel):
    default_exchange: Optional[str] = None
    default_timeframe: Optional[str] = None
    chart_type: Optional[str] = None
