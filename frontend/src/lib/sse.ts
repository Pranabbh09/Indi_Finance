import { API_BASE, getAccessToken } from './api';
import type { PriceUpdate, IndexQuote, MarketStatus } from '../types/market';

interface PriceStreamCallbacks {
  onPriceUpdate: (data: PriceUpdate) => void;
  onMarketStatus?: (data: MarketStatus) => void;
  onError?: (error: Event) => void;
}

interface IndexStreamCallbacks {
  onIndexUpdate: (data: IndexQuote) => void;
  onError?: (error: Event) => void;
}

/**
 * Create authenticated SSE connection for live stock prices.
 * JWT is passed as query parameter since EventSource doesn't support headers.
 */
export async function createPriceStream(
  symbols: string[],
  callbacks: PriceStreamCallbacks
): Promise<() => void> {
  if (symbols.length === 0) return () => {};

  const token = await getAccessToken();
  if (!token) {
    console.error('No auth token for SSE price stream');
    return () => {};
  }

  const url = `${API_BASE}/api/stream/prices?symbols=${symbols.join(',')}&token=${token}`;
  const eventSource = new EventSource(url);

  eventSource.addEventListener('price_update', (event) => {
    try {
      const data: PriceUpdate = JSON.parse(event.data);
      callbacks.onPriceUpdate(data);
    } catch (e) {
      console.error('Failed to parse price update:', e);
    }
  });

  eventSource.addEventListener('market_status', (event) => {
    try {
      const data: MarketStatus = JSON.parse(event.data);
      callbacks.onMarketStatus?.(data);
    } catch (e) {
      console.error('Failed to parse market status:', e);
    }
  });

  eventSource.addEventListener('heartbeat', () => {});

  eventSource.onerror = (error) => {
    console.log('Price stream reconnecting...');
    callbacks.onError?.(error);
  };

  return () => eventSource.close();
}

/**
 * Create public SSE connection for index updates (no auth needed).
 */
export function createIndexStream(
  callbacks: IndexStreamCallbacks
): () => void {
  const url = `${API_BASE}/api/stream/indices`;
  const eventSource = new EventSource(url);

  eventSource.addEventListener('index_update', (event) => {
    try {
      const data: IndexQuote = JSON.parse(event.data);
      callbacks.onIndexUpdate(data);
    } catch (e) {
      console.error('Failed to parse index update:', e);
    }
  });

  eventSource.addEventListener('heartbeat', () => {});

  eventSource.onerror = (error) => {
    console.log('Index stream reconnecting...');
    callbacks.onError?.(error);
  };

  return () => eventSource.close();
}
