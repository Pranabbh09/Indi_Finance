import { TIMEFRAMES } from '../lib/constants';

interface TimeframeSelectorProps {
  selected: string;
  onSelect: (period: string, interval: string) => void;
}

export default function TimeframeSelector({ selected, onSelect }: TimeframeSelectorProps) {
  return (
    <div className="flex gap-1 flex-wrap">
      {TIMEFRAMES.map((tf) => {
        const key = `${tf.period}:${tf.interval}`;
        return (
          <button
            key={tf.label}
            onClick={() => onSelect(tf.period, tf.interval)}
            className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
              selected === key
                ? 'bg-[#2962FF] text-white'
                : 'bg-[#1a1a2e] text-[#8a8a9a] hover:bg-[#2a2a3e]'
            }`}
          >
            {tf.label}
          </button>
        );
      })}
    </div>
  );
}
