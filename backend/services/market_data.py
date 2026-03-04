import yfinance as yf
from models.schemas import StockQuote, OHLCV, SearchResult, IndexQuote
from typing import List
import time


INDEX_MAP = {
    "^NSEI": "NIFTY 50",
    "^BSESN": "SENSEX",
    "^NSEBANK": "Bank Nifty",
}


def get_quote(symbol: str) -> StockQuote:
    """Get full stock quote with fundamentals."""
    ticker = yf.Ticker(symbol)
    info = ticker.info

    price = info.get("currentPrice") or info.get("regularMarketPrice", 0)
    prev_close = info.get("previousClose") or info.get("regularMarketPreviousClose", 0)
    change = price - prev_close if price and prev_close else 0
    change_pct = (change / prev_close * 100) if prev_close else 0

    exchange = "BSE" if symbol.endswith(".BO") else "NSE"

    return StockQuote(
        symbol=symbol,
        name=info.get("shortName") or info.get("longName", symbol),
        exchange=exchange,
        price=price,
        previous_close=prev_close,
        change=round(change, 2),
        change_percent=round(change_pct, 2),
        day_high=info.get("dayHigh") or info.get("regularMarketDayHigh", 0),
        day_low=info.get("dayLow") or info.get("regularMarketDayLow", 0),
        open=info.get("open") or info.get("regularMarketOpen", 0),
        volume=info.get("volume") or info.get("regularMarketVolume", 0),
        market_cap=info.get("marketCap"),
        pe_ratio=info.get("trailingPE"),
        year_high=info.get("fiftyTwoWeekHigh"),
        year_low=info.get("fiftyTwoWeekLow"),
        dividend_yield=info.get("dividendYield"),
        eps=info.get("trailingEps"),
        sector=info.get("sector"),
        industry=info.get("industry"),
    )


def get_quote_fast(symbol: str) -> dict:
    """Get lightweight quote for SSE streaming."""
    ticker = yf.Ticker(symbol)
    info = ticker.info

    price = info.get("currentPrice") or info.get("regularMarketPrice", 0)
    prev_close = info.get("previousClose") or info.get("regularMarketPreviousClose", 0)
    change = price - prev_close if price and prev_close else 0
    change_pct = (change / prev_close * 100) if prev_close else 0

    return {
        "symbol": symbol,
        "price": round(price, 2) if price else 0,
        "change": round(change, 2),
        "change_percent": round(change_pct, 2),
        "volume": info.get("volume") or info.get("regularMarketVolume", 0),
        "day_high": info.get("dayHigh") or info.get("regularMarketDayHigh", 0),
        "day_low": info.get("dayLow") or info.get("regularMarketDayLow", 0),
        "timestamp": int(time.time()),
    }


INTRADAY_INTERVALS = {"1m", "2m", "5m", "15m", "30m", "60m", "90m", "1h"}
IST_OFFSET = 19800  # UTC+5:30 in seconds — lightweight-charts displays UTC so we shift to IST


def get_history(symbol: str, period: str = "1y", interval: str = "1d") -> List[OHLCV]:
    """Get historical OHLCV data."""
    ticker = yf.Ticker(symbol)
    df = ticker.history(period=period, interval=interval)

    is_intraday = interval in INTRADAY_INTERVALS
    result = []
    for idx, row in df.iterrows():
        if is_intraday:
            # Add IST offset so lightweight-charts (UTC display) shows correct IST times
            time_val = int(idx.timestamp()) + IST_OFFSET
        else:
            time_val = idx.strftime("%Y-%m-%d")
        result.append(OHLCV(
            time=time_val,
            open=round(row["Open"], 2),
            high=round(row["High"], 2),
            low=round(row["Low"], 2),
            close=round(row["Close"], 2),
            volume=int(row["Volume"]),
        ))
    return result


def search_stocks(query: str) -> List[SearchResult]:
    """Search for Indian stocks (NSE/BSE)."""
    try:
        search = yf.Ticker(query)
        # Try searching using the query as a ticker search
        results = []

        # Search with .NS and .BO suffixes
        for suffix, exchange in [(".NS", "NSE"), (".BO", "BSE")]:
            try:
                ticker = yf.Ticker(f"{query.upper()}{suffix}")
                info = ticker.info
                if info and info.get("shortName"):
                    results.append(SearchResult(
                        symbol=f"{query.upper()}{suffix}",
                        name=info.get("shortName", ""),
                        exchange=exchange,
                        type=info.get("quoteType", "EQUITY"),
                    ))
            except Exception:
                pass

        # Also try yfinance search
        try:
            search_results = yf.Search(query)
            if hasattr(search_results, "quotes") and search_results.quotes:
                for item in search_results.quotes:
                    symbol = item.get("symbol", "")
                    if symbol.endswith(".NS") or symbol.endswith(".BO"):
                        exchange = "BSE" if symbol.endswith(".BO") else "NSE"
                        # Avoid duplicates
                        if not any(r.symbol == symbol for r in results):
                            results.append(SearchResult(
                                symbol=symbol,
                                name=item.get("shortname") or item.get("longname", ""),
                                exchange=exchange,
                                type=item.get("quoteType", "EQUITY"),
                            ))
        except Exception:
            pass

        return results
    except Exception:
        return []


def get_indices() -> List[IndexQuote]:
    """Get major Indian index quotes."""
    results = []
    for symbol, name in INDEX_MAP.items():
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info

            value = info.get("regularMarketPrice", 0)
            prev_close = info.get("regularMarketPreviousClose") or info.get("previousClose", 0)
            change = value - prev_close if value and prev_close else 0
            change_pct = (change / prev_close * 100) if prev_close else 0

            results.append(IndexQuote(
                symbol=symbol,
                name=name,
                value=round(value, 2) if value else 0,
                change=round(change, 2),
                change_percent=round(change_pct, 2),
            ))
        except Exception:
            results.append(IndexQuote(
                symbol=symbol,
                name=name,
                value=0,
                change=0,
                change_percent=0,
            ))
    return results
