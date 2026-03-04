import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PriceUpdate } from '../types/market';
import { formatINR, formatPercent } from '../lib/formatters';

interface WatchlistItemProps {
  symbol: string;
  displayName?: string;
  livePrice?: PriceUpdate;
  onRemove: (symbol: string) => void;
}

export default function WatchlistItem({ symbol, displayName, livePrice, onRemove }: WatchlistItemProps) {
  const navigate = useNavigate();
  const [flashClass, setFlashClass] = useState('');
  const prevPriceRef = useRef<number | null>(null);

  useEffect(() => {
    if (livePrice && prevPriceRef.current !== null) {
      if (livePrice.price > prevPriceRef.current) {
        setFlashClass('flash-green');
      } else if (livePrice.price < prevPriceRef.current) {
        setFlashClass('flash-red');
      }
      const timer = setTimeout(() => setFlashClass(''), 500);
      return () => clearTimeout(timer);
    }
    if (livePrice) {
      prevPriceRef.current = livePrice.price;
    }
  }, [livePrice?.price]);

  const isPositive = livePrice ? livePrice.change >= 0 : true;

  return (
    <div
      className={`flex items-center justify-between px-3 py-2 hover:bg-[#1a1a2e] cursor-pointer rounded transition-colors ${flashClass}`}
      onClick={() => navigate(`/stock/${encodeURIComponent(symbol)}`)}
    >
      <div className="min-w-0 flex-1">
        <p className="text-white text-sm font-medium truncate">{symbol.replace('.NS', '').replace('.BO', '')}</p>
        {displayName && <p className="text-[#8a8a9a] text-xs truncate">{displayName}</p>}
      </div>

      <div className="text-right shrink-0 ml-2">
        {livePrice ? (
          <>
            <p className="text-white text-sm font-medium">{formatINR(livePrice.price)}</p>
            <p className={`text-xs ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
              {formatPercent(livePrice.change_percent)}
            </p>
          </>
        ) : (
          <p className="text-[#8a8a9a] text-sm">--</p>
        )}
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); onRemove(symbol); }}
        className="ml-2 text-[#8a8a9a] hover:text-red-400 transition-colors text-lg leading-none"
      >
        &times;
      </button>
    </div>
  );
}
