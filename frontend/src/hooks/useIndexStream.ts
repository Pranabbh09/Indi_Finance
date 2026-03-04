import { useEffect, useRef } from 'react';
import { usePriceStore } from '../store/priceStore';
import { createIndexStream } from '../lib/sse';

export function useIndexStream() {
  const updateIndex = usePriceStore((s) => s.updateIndex);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const cleanup = createIndexStream({
      onIndexUpdate: (data) => updateIndex(data.symbol, data),
    });
    cleanupRef.current = cleanup;
    return () => {
      cleanup();
      cleanupRef.current = null;
    };
  }, []);
}
