import { create } from 'zustand';
import type { WatchlistItem } from '../types/market';
import { fetchWatchlist, addToWatchlist, removeFromWatchlist } from '../lib/api';

interface WatchlistStore {
  items: WatchlistItem[];
  symbols: string[];
  loading: boolean;
  error: string | null;

  loadWatchlist: () => Promise<void>;
  addSymbol: (symbol: string, displayName?: string, exchange?: string) => Promise<void>;
  removeSymbol: (symbol: string) => Promise<void>;
  isInWatchlist: (symbol: string) => boolean;
  clearWatchlist: () => void;
}

export const useWatchlistStore = create<WatchlistStore>()((set, get) => ({
  items: [],
  symbols: [],
  loading: false,
  error: null,

  loadWatchlist: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetchWatchlist();
      set({
        items: response.items,
        symbols: response.items.map((i) => i.symbol),
        loading: false,
      });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addSymbol: async (symbol, displayName, exchange) => {
    try {
      const item = await addToWatchlist(symbol, displayName, exchange);
      set((state) => ({
        items: [...state.items, item],
        symbols: [...state.symbols, item.symbol],
      }));
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  removeSymbol: async (symbol) => {
    try {
      await removeFromWatchlist(symbol);
      set((state) => ({
        items: state.items.filter((i) => i.symbol !== symbol),
        symbols: state.symbols.filter((s) => s !== symbol),
      }));
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  isInWatchlist: (symbol) => get().symbols.includes(symbol),

  clearWatchlist: () => set({ items: [], symbols: [] }),
}));
