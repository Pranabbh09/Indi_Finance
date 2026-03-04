import { useState, useRef, useEffect } from 'react';

export type ChartType = 'candlestick' | 'bar' | 'line' | 'area' | 'baseline';

const CHART_TYPES: { id: ChartType; label: string }[] = [
  { id: 'candlestick', label: 'Candles' },
  { id: 'bar', label: 'Bars' },
  { id: 'line', label: 'Line' },
  { id: 'area', label: 'Area' },
  { id: 'baseline', label: 'Baseline' },
];

interface ChartTypeToggleProps {
  chartType: ChartType;
  onChange: (type: ChartType) => void;
}

export default function ChartTypeToggle({ chartType, onChange }: ChartTypeToggleProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const current = CHART_TYPES.find((t) => t.id === chartType)!;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1 text-xs rounded font-medium bg-[#1a1a2e] text-[#8a8a9a] hover:bg-[#2a2a3e] transition-colors"
      >
        {current.label}
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-8 w-36 bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg shadow-xl z-50 py-1">
          {CHART_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => { onChange(t.id); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors ${
                t.id === chartType
                  ? 'text-[#2962FF] bg-[#1e2d47]'
                  : 'text-[#e0e0e0] hover:bg-[#2a2a3e]'
              }`}
            >
              <span className="w-3 flex-shrink-0">
                {t.id === chartType && (
                  <svg className="w-3 h-3 text-[#2962FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
