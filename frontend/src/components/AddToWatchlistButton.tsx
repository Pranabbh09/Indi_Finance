import { useState } from 'react';
import { useWatchlistStore } from '../store/watchlistStore';

interface AddToWatchlistButtonProps {
  symbol: string;
  displayName?: string;
}

export default function AddToWatchlistButton({ symbol, displayName }: AddToWatchlistButtonProps) {
  const { isInWatchlist, addSymbol, removeSymbol } = useWatchlistStore();
  const [loading, setLoading] = useState(false);

  const inWatchlist = isInWatchlist(symbol);

  const handleClick = async () => {
    setLoading(true);
    try {
      if (inWatchlist) {
        await removeSymbol(symbol);
      } else {
        const exchange = symbol.endsWith('.BO') ? 'BSE' : 'NSE';
        await addSymbol(symbol, displayName, exchange);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ${
        inWatchlist
          ? 'bg-[#2a2a3e] text-[#e0e0e0] hover:bg-red-900 hover:text-red-200'
          : 'bg-[#2962FF] text-white hover:bg-[#1e4fd6]'
      }`}
    >
      {loading ? '...' : inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
    </button>
  );
}
