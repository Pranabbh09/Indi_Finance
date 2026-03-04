import axios from 'axios';
import { auth } from './firebase';
import type { StockQuote, OHLCV, SearchResult, IndexQuote } from '../types/market';
import type { WatchlistResponse, WatchlistItem, UserPreferences } from '../types/market';

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE });

// Interceptor: attach Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Public endpoints (no auth needed) ---

export async function fetchQuote(symbol: string): Promise<StockQuote> {
  const { data } = await api.get('/api/quote', { params: { symbol } });
  return data;
}

export async function fetchHistory(symbol: string, period = '1y', interval = '1d'): Promise<OHLCV[]> {
  const { data } = await api.get('/api/history', { params: { symbol, period, interval } });
  return data;
}

export async function searchStocks(query: string): Promise<SearchResult[]> {
  const { data } = await api.get('/api/search', { params: { q: query } });
  return data;
}

export async function fetchIndices(): Promise<IndexQuote[]> {
  const { data } = await api.get('/api/indices');
  return data;
}

// --- Protected endpoints (auth required) ---

export async function fetchWatchlist(): Promise<WatchlistResponse> {
  const { data } = await api.get('/api/watchlist');
  return data;
}

export async function addToWatchlist(symbol: string, displayName?: string, exchange = 'NSE'): Promise<WatchlistItem> {
  const { data } = await api.post('/api/watchlist', {
    symbol, display_name: displayName, exchange,
  });
  return data;
}

export async function removeFromWatchlist(symbol: string): Promise<void> {
  await api.delete(`/api/watchlist/${symbol}`);
}

export async function checkInWatchlist(symbol: string): Promise<boolean> {
  const { data } = await api.get(`/api/watchlist/check/${symbol}`);
  return data.in_watchlist;
}

export async function fetchPreferences(): Promise<UserPreferences> {
  const { data } = await api.get('/api/preferences');
  return data;
}

export async function updatePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
  const { data } = await api.put('/api/preferences', prefs);
  return data;
}

// --- News ---

export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  image: string | null;
  source: string;
  published_at: string;
}

export async function fetchNews(q?: string): Promise<NewsArticle[]> {
  const params: Record<string, string> = {};
  if (q) params.q = q;
  const { data } = await api.get('/api/news', { params });
  return data;
}

// --- Helper: get current access token (for SSE) ---
export async function getAccessToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}
