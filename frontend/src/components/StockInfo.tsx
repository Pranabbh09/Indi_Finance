import type { StockQuote } from '../types/market';
import { formatINR, formatLargeNumber } from '../lib/formatters';

interface StockInfoProps {
  quote: StockQuote;
}

export default function StockInfo({ quote }: StockInfoProps) {
  const stats = [
    { label: 'Open', value: formatINR(quote.open) },
    { label: 'Day High', value: formatINR(quote.day_high) },
    { label: 'Day Low', value: formatINR(quote.day_low) },
    { label: 'Prev Close', value: formatINR(quote.previous_close) },
    { label: 'Volume', value: quote.volume.toLocaleString('en-IN') },
    { label: 'Market Cap', value: quote.market_cap ? formatLargeNumber(quote.market_cap) : 'N/A' },
    { label: 'P/E Ratio', value: quote.pe_ratio ? quote.pe_ratio.toFixed(2) : 'N/A' },
    { label: 'EPS', value: quote.eps ? formatINR(quote.eps) : 'N/A' },
    { label: '52W High', value: quote.year_high ? formatINR(quote.year_high) : 'N/A' },
    { label: '52W Low', value: quote.year_low ? formatINR(quote.year_low) : 'N/A' },
    { label: 'Div Yield', value: quote.dividend_yield ? `${(quote.dividend_yield * 100).toFixed(2)}%` : 'N/A' },
    { label: 'Sector', value: quote.sector || 'N/A' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {stats.map(({ label, value }) => (
        <div key={label} className="bg-[#1a1a2e] rounded-lg px-4 py-3">
          <p className="text-[#8a8a9a] text-xs">{label}</p>
          <p className="text-white text-sm font-medium mt-1">{value}</p>
        </div>
      ))}
    </div>
  );
}
