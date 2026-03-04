import { useIndexStream } from '../hooks/useIndexStream';
import { usePriceStore } from '../store/priceStore';
import { INDICES } from '../lib/constants';
import MarketStatus from './MarketStatus';

export default function IndexBar() {
  useIndexStream();
  const indices = usePriceStore((s) => s.indices);

  return (
    <div className="bg-[#0a0a14] border-b border-[#2a2a3e] px-4 py-2 overflow-x-auto">
      <div className="max-w-7xl mx-auto flex items-center gap-6 text-sm min-w-max">
        <MarketStatus />
        {INDICES.map(({ symbol, name }) => {
          const data = indices[symbol];
          if (!data) {
            return (
              <div key={symbol} className="flex items-center gap-2">
                <span className="text-[#8a8a9a]">{name}</span>
                <span className="text-[#8a8a9a]">--</span>
              </div>
            );
          }
          const isPositive = data.change >= 0;
          return (
            <div key={symbol} className="flex items-center gap-2">
              <span className="text-white font-medium">{name}</span>
              <span className="text-white">{data.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              <span className={isPositive ? 'text-green-400' : 'text-red-400'}>
                {isPositive ? '+' : ''}{data.change.toFixed(2)} ({isPositive ? '+' : ''}{data.change_percent.toFixed(2)}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
