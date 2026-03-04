import { useEffect, useState } from 'react';
import { fetchHistory } from '../lib/api';
import type { OHLCV } from '../types/market';
import { INDICES } from '../lib/constants';
import Watchlist from '../components/Watchlist';
import Chart from '../components/Chart';
import TimeframeSelector from '../components/TimeframeSelector';
import ChartTypeToggle from '../components/ChartTypeToggle';
import type { ChartType } from '../components/ChartTypeToggle';

export default function Dashboard() {
  const [selectedIndex, setSelectedIndex] = useState(INDICES[0]);
  const [indexData, setIndexData] = useState<OHLCV[]>([]);
  const [period, setPeriod] = useState('1d');
  const [interval, setInterval] = useState('5m');
  const [chartType, setChartType] = useState<ChartType>('candlestick');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchHistory(selectedIndex.symbol, period, interval)
      .then(setIndexData)
      .catch(() => setIndexData([]))
      .finally(() => setLoading(false));
  }, [selectedIndex.symbol, period, interval]);

  return (
    <div className="h-full flex overflow-hidden">
      {/* Watchlist sidebar */}
      <div className="w-64 border-r border-[#1a1a2e] flex flex-col shrink-0 overflow-hidden">
        <Watchlist />
      </div>

      {/* Chart area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Single compact toolbar row */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-[#1a1a2e] gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            {/* Index selector */}
            <div className="flex gap-1">
              {INDICES.map((idx) => (
                <button
                  key={idx.symbol}
                  onClick={() => setSelectedIndex(idx)}
                  className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
                    selectedIndex.symbol === idx.symbol
                      ? 'bg-[#2962FF] text-white'
                      : 'bg-[#1a1a2e] text-[#8a8a9a] hover:bg-[#2a2a3e]'
                  }`}
                >
                  {idx.name}
                </button>
              ))}
            </div>
            <div className="w-px h-4 bg-[#2a2a3e]" />
            <TimeframeSelector selected={`${period}:${interval}`} onSelect={(p, i) => { setPeriod(p); setInterval(i); }} />
          </div>
          <ChartTypeToggle chartType={chartType} onChange={setChartType} />
        </div>

        {/* Chart — fills remaining space */}
        <div className="flex-1 min-h-0 p-2">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2962FF]" />
            </div>
          ) : (
            <Chart data={indexData} chartType={chartType} />
          )}
        </div>
      </div>
    </div>
  );
}
