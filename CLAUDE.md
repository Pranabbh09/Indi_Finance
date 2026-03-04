This is a multi-user Indian stock market charting platform.

ARCHITECTURE:
- React (Vite) frontend + Python (FastAPI) backend
- Supabase for auth (OAuth 2.0: Google, GitHub, email) + PostgreSQL database
- SSE (Server-Sent Events) for real-time price streaming
- REST (HTTP) for one-time data fetches

AUTH FLOW:
- Frontend uses @supabase/supabase-js for login/signup (OAuth 2.0 redirect)
- Supabase returns JWT access_token
- Frontend sends JWT in Authorization: Bearer header (Axios interceptor)
- For SSE: token sent as query param (EventSource doesn't support headers)
- Backend verifies JWT using python-jose with Supabase JWT secret
- Backend extracts user_id (sub claim) for DB queries

PROTECTED vs PUBLIC:
- Public: /api/quote, /api/history, /api/search, /api/indices, /api/stream/indices
- Protected (require JWT): /api/watchlist, /api/preferences, /api/stream/prices

DATABASE (Supabase PostgreSQL):
- watchlists table: user_id, symbol, display_name, exchange, sort_order
- user_preferences table: user_id, default_exchange, default_timeframe, chart_type
- Row Level Security ensures users only see their own data

SSE EVENTS:
- price_update: {symbol, price, change, change_percent, volume, timestamp}
- index_update: {symbol, name, value, change, change_percent}
- market_status: {is_open, next_event}
- heartbeat: {time}

KEY RULE: Only services/market_data.py imports yfinance. Never skip the abstraction layer.

Read indian-stock-platform-spec-v4.md for the full specification.
