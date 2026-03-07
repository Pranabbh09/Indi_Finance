# Indian Stock Market Platform

A real-time Indian stock market charting platform with watchlists, technical indicators, and market news. Built for multi-user use with Firebase authentication.

## Features

- **Real-time price streaming** via Server-Sent Events (SSE)
- **Interactive charts** — candlestick and line, powered by Lightweight Charts
- **Technical indicators** — SMA (20/50/200), EMA (12/26), Bollinger Bands, RSI, MACD, Volume
- **Market indices** — NIFTY 50, SENSEX, Bank Nifty live ticker bar
- **Watchlist** — per-user, persisted to Supabase PostgreSQL
- **Stock search** — search NSE/BSE symbols
- **Market news** — via NewsAPI
- **Auth** — Google/GitHub/email OAuth via Firebase + Supabase JWT

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Charts | Lightweight Charts v5 |
| State | Zustand |
| Backend | Python 3.11+, FastAPI, Uvicorn |
| Market Data | yfinance |
| Auth | Firebase (frontend) + Firebase Admin SDK (backend JWT verification) |
| Database | Supabase PostgreSQL (watchlists, user preferences) |
| Streaming | Server-Sent Events (SSE) |
| News | NewsAPI |

## Project Structure

```
indian-stock-platform/
├── backend/
│   ├── main.py                 # FastAPI app, CORS, router registration
│   ├── config.py               # Settings (env vars)
│   ├── routes/
│   │   ├── quote.py            # GET /api/quote
│   │   ├── history.py          # GET /api/history
│   │   ├── search.py           # GET /api/search
│   │   ├── indices.py          # GET /api/indices
│   │   ├── stream.py           # SSE /api/stream/prices, /api/stream/indices
│   │   ├── watchlist.py        # GET/POST/DELETE /api/watchlist (protected)
│   │   ├── preferences.py      # GET/PUT /api/preferences (protected)
│   │   └── news.py             # GET /api/news
│   └── services/
│       ├── market_data.py      # yfinance abstraction (only file that imports yfinance)
│       ├── price_manager.py    # Background SSE price polling manager
│       ├── watchlist.py        # Watchlist DB operations
│       └── news.py             # NewsAPI integration
└── frontend/
    └── src/
        ├── App.tsx
        ├── pages/
        │   ├── Dashboard.tsx   # Index chart + watchlist sidebar
        │   ├── StockDetail.tsx # Per-stock chart + indicators
        │   ├── News.tsx        # Market news feed
        │   └── Login.tsx
        ├── components/
        │   ├── Chart.tsx       # Lightweight Charts wrapper
        │   ├── Watchlist.tsx
        │   ├── IndexBar.tsx    # Live index ticker at top
        │   ├── StockSearch.tsx
        │   └── ...
        ├── hooks/
        │   ├── usePriceStream.ts   # SSE hook for stock prices
        │   └── useIndexStream.ts   # SSE hook for indices
        ├── store/
        │   ├── priceStore.ts       # Zustand live price store
        │   └── watchlistStore.ts
        └── lib/
            ├── api.ts              # Axios API client
            ├── indicators.ts       # SMA, EMA, Bollinger, RSI, MACD, Volume calculations
            ├── firebase.ts         # Firebase init
            └── constants.ts        # TIMEFRAMES, INDICES
```

## API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quote?symbol=` | Current quote for a symbol |
| GET | `/api/history?symbol=&period=&interval=` | OHLCV history |
| GET | `/api/search?q=` | Search symbols |
| GET | `/api/indices` | Snapshot of NIFTY 50, SENSEX, Bank Nifty |
| GET | `/api/news` | Latest market news |
| SSE | `/api/stream/indices` | Live index updates |

### Protected (require Firebase JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| SSE | `/api/stream/prices?symbols=&token=` | Live price stream for symbols |
| GET/POST/DELETE | `/api/watchlist` | User watchlist management |
| GET/PUT | `/api/preferences` | User preferences |

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- Firebase project (for auth)
- Supabase project (for database)
- NewsAPI key

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e .
```

Create a `.env` file in `backend/`:

```env
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_SERVICE_ACCOUNT=firebase-service-account.json
NEWSAPI_KEY=your-newsapi-key
```

Place your Firebase service account JSON at `backend/firebase-service-account.json`.

Start the server:

```bash
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_BASE_URL=http://localhost:8000
```

Start the dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Auth Flow

1. User signs in via Firebase (Google/GitHub/email OAuth)
2. Firebase returns a JWT `idToken`
3. Frontend attaches token as `Authorization: Bearer <token>` on all protected REST requests (via Axios interceptor)
4. For SSE connections (which don't support headers), the token is passed as a `?token=` query parameter
5. Backend verifies the JWT using Firebase Admin SDK and extracts `user_id` for database queries

## Timeframes

| Label | Period | Interval |
|-------|--------|----------|
| 5m | 1 day | 5 minutes |
| 15m | 5 days | 15 minutes |
| 30m | 1 month | 30 minutes |
| 1H | 3 months | 60 minutes |
| 1D | 1 year | Daily |
| 1W | 2 years | Weekly |
| 1M | 5 years | Monthly |
| MAX | All time | Monthly |
