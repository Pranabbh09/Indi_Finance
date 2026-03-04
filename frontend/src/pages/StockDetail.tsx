import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchQuote, fetchHistory } from '../lib/api';
import { usePriceStream } from '../hooks/usePriceStream';
import { usePriceStore } from '../store/priceStore';
import type { StockQuote, OHLCV } from '../types/market';
import Chart from '../components/Chart';
import TimeframeSelector from '../components/TimeframeSelector';
import ChartTypeToggle from '../components/ChartTypeToggle';
import type { ChartType } from '../components/ChartTypeToggle';
import IndicatorSelector from '../components/IndicatorSelector';
import StockInfo from '../components/StockInfo';
import AddToWatchlistButton from '../components/AddToWatchlistButton';
import { formatINR, formatPercent } from '../lib/formatters';
import type { IndicatorId } from '../lib/indicators';

export default function StockDetail() {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [historyData, setHistoryData] = useState<OHLCV[]>([]);
  const [period, setPeriod] = useState('1y');
  const [interval, setInterval] = useState('1d');
  const [chartType, setChartType] = useState<ChartType>('candlestick');
  const [activeIndicators, setActiveIndicators] = useState<IndicatorId[]>(['volume']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const decodedSymbol = symbol ? decodeURIComponent(symbol) : '';
  const symbols = decodedSymbol ? [decodedSymbol] : [];
  usePriceStream(symbols);

  const livePrice = usePriceStore((s) => s.prices[decodedSymbol]);

  useEffect(() => {
    if (!decodedSymbol) return;

    setLoading(true);
    setError('');

    Promise.all([
      fetchQuote(decodedSymbol),
      fetchHistory(decodedSymbol, period, interval),
    ])
      .then(([q, h]) => {
        setQuote(q);
        setHistoryData(h);
      })
      .catch((e) => setError(e.message || 'Failed to load stock data'))
      .finally(() => setLoading(false));
  }, [decodedSymbol]);

  useEffect(() => {
    if (!decodedSymbol) return;
    fetchHistory(decodedSymbol, period, interval)
      .then(setHistoryData)
      .catch(() => setHistoryData([]));
  }, [period, interval]);

  const handleTimeframeChange = (newPeriod: string, newInterval: string) => {
    setPeriod(newPeriod);
    setInterval(newInterval);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2962FF]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-[#2962FF] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#1e4fd6]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!quote) return null;

  const displayPrice = livePrice?.price ?? quote.price;
  const displayChange = livePrice?.change ?? quote.change;
  const displayChangePct = livePrice?.change_percent ?? quote.change_percent;
  const isPositive = displayChange >= 0;

  return (
    <div className="h-full overflow-y-auto px-6 py-4">
      <button
        onClick={() => navigate(-1)}
        className="text-[#8a8a9a] hover:text-white text-sm mb-4 transition-colors"
      >
        &larr; Back
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{quote.name}</h1>
            <span className="text-[#8a8a9a] text-sm">{decodedSymbol}</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-3xl font-bold text-white">{formatINR(displayPrice)}</span>
            <span className={`text-lg font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
              {isPositive ? '+' : ''}{displayChange.toFixed(2)} ({formatPercent(displayChangePct)})
            </span>
          </div>
        </div>
        <AddToWatchlistButton symbol={decodedSymbol} displayName={quote.name} />
      </div>

      <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <TimeframeSelector selected={`${period}:${interval}`} onSelect={handleTimeframeChange} />
          <IndicatorSelector active={activeIndicators} onChange={setActiveIndicators} />
        </div>
        <ChartTypeToggle chartType={chartType} onChange={setChartType} />
      </div>

      <div className="h-[520px]">
        <Chart data={historyData} chartType={chartType} indicators={activeIndicators} />
      </div>

      <div className="mt-6">
        <h2 className="text-white font-semibold text-lg mb-4">Fundamentals</h2>
        <StockInfo quote={quote} />
      </div>
    </div>
  );
}
