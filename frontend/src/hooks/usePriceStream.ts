import { useEffect, useRef } from 'react';
import { usePriceStore } from '../store/priceStore';
import { createPriceStream } from '../lib/sse';

export function usePriceStream(symbols: string[]) {
  const updatePrice = usePriceStore((s) => s.updatePrice);
  const setMarketStatus = usePriceStore((s) => s.setMarketStatus);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    if (symbols.length === 0) return;

    let cancelled = false;

    createPriceStream(symbols, {
      onPriceUpdate: (data) => {
        if (!cancelled) updatePrice(data.symbol, data);
      },
      onMarketStatus: (status) => {
        if (!cancelled) setMarketStatus(status);
      },
    }).then((cleanup) => {
      if (cancelled) {
        cleanup();
      } else {
        cleanupRef.current = cleanup;
      }
    });

    return () => {
      cancelled = true;
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [symbols.join(',')]);
}
