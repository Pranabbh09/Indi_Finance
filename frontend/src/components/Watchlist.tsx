import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWatchlistStore } from '../store/watchlistStore';
import { usePriceStore } from '../store/priceStore';
import { usePriceStream } from '../hooks/usePriceStream';
import { searchStocks } from '../lib/api';
import type { SearchResult } from '../types/market';
import WatchlistItemComponent from './WatchlistItem';

export default function Watchlist() {
  const { user } = useAuth();
  const { items, symbols, loading, loadWatchlist, addSymbol, removeSymbol } = useWatchlistStore();
  const prices = usePriceStore((s) => s.prices);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  usePriceStream(symbols);

  useEffect(() => {
    if (user) {
      loadWatchlist();
    }
  }, [user]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const results = await searchStocks(query);
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async (result: SearchResult) => {
    await addSymbol(result.symbol, result.name, result.exchange);
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="h-full flex flex-col bg-[#0f0f1a] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a3e]">
        <h2 className="text-white font-semibold text-sm">Watchlist</h2>
        <button
          onClick={() => setShowSearch(!showSearch)}
          className="text-[#2962FF] hover:text-[#1e4fd6] text-lg leading-none transition-colors"
        >
          {showSearch ? '−' : '+'}
        </button>
      </div>

      {showSearch && (
        <div className="px-3 py-2 border-b border-[#2a2a3e]">
          <input
            type="text"
            placeholder="Search to add..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full bg-[#1a1a2e] border border-[#2a2a3e] text-white px-3 py-2 rounded text-sm focus:outline-none focus:border-[#2962FF] placeholder-[#8a8a9a]"
            autoFocus
          />
          {searching && <p className="text-[#8a8a9a] text-xs mt-1">Searching...</p>}
          {searchResults.length > 0 && (
            <div className="mt-1 max-h-40 overflow-y-auto">
              {searchResults.map((result) => (
                <button
                  key={result.symbol}
                  onClick={() => handleAdd(result)}
                  className="w-full text-left px-2 py-1.5 hover:bg-[#2a2a3e] rounded text-sm transition-colors"
                >
                  <span className="text-white">{result.symbol}</span>
                  <span className="text-[#8a8a9a] ml-2 text-xs">{result.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="py-1 flex-1 overflow-y-auto">
        {loading ? (
          <div className="px-4 py-8 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2962FF] mx-auto" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-[#8a8a9a] text-sm text-center py-8 px-4">
            Add stocks to your watchlist
          </p>
        ) : (
          items.map((item) => (
            <WatchlistItemComponent
              key={item.symbol}
              symbol={item.symbol}
              displayName={item.display_name}
              livePrice={prices[item.symbol]}
              onRemove={removeSymbol}
            />
          ))
        )}
      </div>
    </div>
  );
}
