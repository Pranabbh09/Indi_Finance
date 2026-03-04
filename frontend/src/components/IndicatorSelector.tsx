import { useState, useRef, useEffect } from 'react';
import { INDICATORS, type IndicatorId } from '../lib/indicators';

interface IndicatorSelectorProps {
  active: IndicatorId[];
  onChange: (indicators: IndicatorId[]) => void;
}

export default function IndicatorSelector({ active, onChange }: IndicatorSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const toggle = (id: IndicatorId) => {
    onChange(
      active.includes(id) ? active.filter((i) => i !== id) : [...active, id],
    );
  };

  const overlays = INDICATORS.filter((i) => i.category === 'overlay');
  const oscillators = INDICATORS.filter((i) => i.category === 'oscillator');

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded font-medium transition-colors ${
          active.length > 0
            ? 'bg-[#2962FF] text-white'
            : 'bg-[#1a1a2e] text-[#8a8a9a] hover:bg-[#2a2a3e]'
        }`}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        Indicators{active.length > 0 && ` (${active.length})`}
      </button>

      {open && (
        <div className="absolute left-0 top-8 w-56 bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg shadow-xl z-50 py-1">
          <p className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#6a6a7a] font-semibold">
            Overlays
          </p>
          {overlays.map((ind) => (
            <button
              key={ind.id}
              onClick={() => toggle(ind.id)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#e0e0e0] hover:bg-[#2a2a3e] transition-colors"
            >
              <span
                className="w-3 h-3 rounded-sm border border-[#3a3a4e] flex items-center justify-center"
                style={{ backgroundColor: active.includes(ind.id) ? (ind.color ?? '#2962FF') : 'transparent' }}
              >
                {active.includes(ind.id) && (
                  <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              {ind.color && (
                <span className="w-4 h-0.5 rounded" style={{ backgroundColor: ind.color }} />
              )}
              {ind.label}
            </button>
          ))}

          <div className="my-1 border-t border-[#2a2a3e]" />

          <p className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#6a6a7a] font-semibold">
            Oscillators
          </p>
          {oscillators.map((ind) => (
            <button
              key={ind.id}
              onClick={() => toggle(ind.id)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#e0e0e0] hover:bg-[#2a2a3e] transition-colors"
            >
              <span
                className="w-3 h-3 rounded-sm border border-[#3a3a4e] flex items-center justify-center"
                style={{ backgroundColor: active.includes(ind.id) ? '#2962FF' : 'transparent' }}
              >
                {active.includes(ind.id) && (
                  <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              {ind.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
