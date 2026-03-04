import { usePriceStore } from '../store/priceStore';

export default function MarketStatus() {
  const marketStatus = usePriceStore((s) => s.marketStatus);

  const isOpen = marketStatus?.is_open ?? false;

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
      <span className={`text-xs ${isOpen ? 'text-green-400' : 'text-red-400'}`}>
        {isOpen ? 'Market Open' : 'Market Closed'}
      </span>
    </div>
  );
}
