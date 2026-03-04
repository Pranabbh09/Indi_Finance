import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchStocks } from '../lib/api';
import type { SearchResult } from '../types/market';

export default function StockSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchStocks(value);
        setResults(data);
        setIsOpen(data.length > 0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleSelect = (symbol: string) => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    navigate(`/stock/${encodeURIComponent(symbol)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
    }
  };

  return (
    <div className="relative w-full max-w-md" ref={wrapperRef}>
      <input
        type="text"
        placeholder="Search stocks..."
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full bg-[#1a1a2e] border border-[#2a2a3e] text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-[#2962FF] placeholder-[#8a8a9a]"
      />
      {loading && (
        <div className="absolute right-3 top-2.5">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#2962FF]" />
        </div>
      )}

      {isOpen && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
          {results.map((result) => (
            <button
              key={result.symbol}
              onClick={() => handleSelect(result.symbol)}
              className="w-full text-left px-4 py-3 hover:bg-[#2a2a3e] transition-colors border-b border-[#2a2a3e] last:border-b-0"
            >
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-white font-medium text-sm">{result.symbol}</span>
                  <p className="text-[#8a8a9a] text-xs truncate">{result.name}</p>
                </div>
                <span className="text-[#8a8a9a] text-xs">{result.exchange}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
