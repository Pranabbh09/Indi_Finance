import { create } from 'zustand';
import type { PriceUpdate, IndexQuote, MarketStatus } from '../types/market';

interface PriceStore {
  prices: Record<string, PriceUpdate>;
  indices: Record<string, IndexQuote>;
  marketStatus: MarketStatus | null;

  updatePrice: (symbol: string, data: PriceUpdate) => void;
  updateIndex: (symbol: string, data: IndexQuote) => void;
  setMarketStatus: (status: MarketStatus) => void;
}

export const usePriceStore = create<PriceStore>()((set) => ({
  prices: {},
  indices: {},
  marketStatus: null,

  updatePrice: (symbol, data) =>
    set((state) => ({
      prices: { ...state.prices, [symbol]: data },
    })),

  updateIndex: (symbol, data) =>
    set((state) => ({
      indices: { ...state.indices, [symbol]: data },
    })),

  setMarketStatus: (status) => set({ marketStatus: status }),
}));
