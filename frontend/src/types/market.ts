// --- Market Data Types ---

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  previous_close: number;
  change: number;
  change_percent: number;
  day_high: number;
  day_low: number;
  open: number;
  volume: number;
  market_cap?: number;
  pe_ratio?: number;
  year_high?: number;
  year_low?: number;
  dividend_yield?: number;
  eps?: number;
  sector?: string;
  industry?: string;
}

export interface OHLCV {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface IndexQuote {
  symbol: string;
  name: string;
  value: number;
  change: number;
  change_percent: number;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
  change_percent: number;
  volume: number;
  day_high: number;
  day_low: number;
  timestamp: number;
}

export interface MarketStatus {
  is_open: boolean;
  next_event: string;
}

// --- Watchlist Types ---

export interface WatchlistItem {
  id: string;
  symbol: string;
  display_name?: string;
  exchange: string;
  added_at?: string;
  sort_order: number;
}

export interface WatchlistResponse {
  items: WatchlistItem[];
  count: number;
}

// --- User Preferences ---

export interface UserPreferences {
  default_exchange: string;
  default_timeframe: string;
  chart_type: string;
}
