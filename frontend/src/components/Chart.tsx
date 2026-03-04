import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  HistogramSeries,
  BarSeries,
  AreaSeries,
  BaselineSeries,
  type IChartApi,
  type Time,
} from 'lightweight-charts';
import type { OHLCV } from '../types/market';
import type { IndicatorId } from '../lib/indicators';
import type { ChartType } from './ChartTypeToggle';
import {
  calcSMA,
  calcEMA,
  calcBollingerBands,
  calcRSI,
  calcMACD,
  calcVolume,
  INDICATORS,
} from '../lib/indicators';
import { formatLargeNumber } from '../lib/formatters';

class ChartErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-[500px] bg-[#0f0f1a] rounded-lg">
          <p className="text-[#8a8a9a]">Failed to render chart.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const THEME = {
  layout: { background: { color: '#0f0f1a' }, textColor: '#8a8a9a' },
  grid: { vertLines: { color: '#1a1a2e' }, horzLines: { color: '#1a1a2e' } },
  crosshair: { mode: 0 as const },
  rightPriceScale: { borderColor: '#2a2a3e' },
  timeScale: { borderColor: '#2a2a3e', timeVisible: true },
};

const SUB_THEME = {
  ...THEME,
  handleScroll: false,
  handleScale: false,
  timeScale: { borderColor: '#1a1a2e', timeVisible: false },
  leftPriceScale: { visible: false },
};

interface LegendValues {
  o: number; h: number; l: number; c: number; v: number;
}

interface ChartProps {
  data: OHLCV[];
  chartType: ChartType;
  indicators?: IndicatorId[];
}

function ChartInner({ data, chartType, indicators = [] }: ChartProps) {
  const mainRef  = useRef<HTMLDivElement>(null);
  const rsiRef   = useRef<HTMLDivElement>(null);
  const macdRef  = useRef<HTMLDivElement>(null);
  const [renderError, setRenderError] = useState(false);
  const [legend, setLegend] = useState<LegendValues | null>(null);
  const [rsiValue, setRsiValue] = useState<number | null>(null);
  const [macdValues, setMacdValues] = useState<{ macd: number; signal: number; histogram: number } | null>(null);

  const showRSI    = indicators.includes('rsi');
  const showMACD   = indicators.includes('macd');
  const showVolume = indicators.includes('volume');
  const overlays   = indicators.filter(
    (id) => INDICATORS.find((i) => i.id === id)?.category === 'overlay',
  );

  useEffect(() => {
    if (!mainRef.current || data.length === 0) return;
    setRenderError(false);

    // Seed legend with last bar
    const lastBar = data[data.length - 1];
    setLegend({ o: lastBar.open, h: lastBar.high, l: lastBar.low, c: lastBar.close, v: lastBar.volume });
    setRsiValue(null);
    setMacdValues(null);

    const allCharts: IChartApi[] = [];
    const subCharts: IChartApi[] = [];
    let timerId: ReturnType<typeof setTimeout>;

    try {
      // ── Main chart ──────────────────────────────────────────────────────
      const main = createChart(mainRef.current, {
        ...THEME,
        width: mainRef.current.clientWidth,
        height: mainRef.current.clientHeight || 500,
      });
      allCharts.push(main);

      const ohlc = data.map((d) => ({
        time: d.time as Time,
        open: d.open, high: d.high, low: d.low, close: d.close,
      }));

      if (chartType === 'candlestick') {
        main.addSeries(CandlestickSeries, {
          upColor: '#26A69A', downColor: '#EF5350',
          borderUpColor: '#26A69A', borderDownColor: '#EF5350',
          wickUpColor: '#26A69A', wickDownColor: '#EF5350',
        }).setData(ohlc);
      } else if (chartType === 'bar') {
        main.addSeries(BarSeries, {
          upColor: '#26A69A', downColor: '#EF5350',
        }).setData(ohlc);
      } else if (chartType === 'area') {
        main.addSeries(AreaSeries, {
          lineColor: '#2962FF',
          topColor: 'rgba(41,98,255,0.28)',
          bottomColor: 'rgba(41,98,255,0.02)',
          lineWidth: 2,
          priceLineVisible: false,
        }).setData(ohlc.map((d) => ({ time: d.time, value: d.close })));
      } else if (chartType === 'baseline') {
        const closes = data.map((d) => d.close);
        const basePrice = (Math.max(...closes) + Math.min(...closes)) / 2;
        main.addSeries(BaselineSeries, {
          baseValue: { type: 'price', price: basePrice },
          topLineColor: '#26A69A',
          topFillColor1: 'rgba(38,166,154,0.28)',
          topFillColor2: 'rgba(38,166,154,0.02)',
          bottomLineColor: '#EF5350',
          bottomFillColor1: 'rgba(239,83,80,0.02)',
          bottomFillColor2: 'rgba(239,83,80,0.28)',
          lineWidth: 2,
          priceLineVisible: false,
        }).setData(ohlc.map((d) => ({ time: d.time, value: d.close })));
      } else {
        // line
        main.addSeries(LineSeries, { color: '#2962FF', lineWidth: 2, priceLineVisible: false })
          .setData(ohlc.map((d) => ({ time: d.time, value: d.close })));
      }

      // ── Overlay indicators (same chart instance = always aligned) ────────
      for (const id of overlays) {
        const cfg = INDICATORS.find((i) => i.id === id);
        if (!cfg) continue;
        const lineOpts = { lineWidth: 1 as const, lastValueVisible: false, priceLineVisible: false };

        if (id === 'sma20' || id === 'sma50' || id === 'sma200') {
          const period = id === 'sma20' ? 20 : id === 'sma50' ? 50 : 200;
          main.addSeries(LineSeries, { ...lineOpts, color: cfg.color ?? '#E2CC00' })
            .setData(calcSMA(data, period) as any);
        } else if (id === 'ema12' || id === 'ema26') {
          const period = id === 'ema12' ? 12 : 26;
          main.addSeries(LineSeries, { ...lineOpts, color: cfg.color ?? '#00BCD4' })
            .setData(calcEMA(data, period) as any);
        } else if (id === 'bollinger') {
          const bb = calcBollingerBands(data, 20, 2);
          main.addSeries(LineSeries, { ...lineOpts, color: '#EF5350' })
            .setData(bb.map((b) => ({ time: b.time as Time, value: b.upper })));
          main.addSeries(LineSeries, { ...lineOpts, color: '#2962FF' })
            .setData(bb.map((b) => ({ time: b.time as Time, value: b.middle })));
          main.addSeries(LineSeries, { ...lineOpts, color: '#26A69A' })
            .setData(bb.map((b) => ({ time: b.time as Time, value: b.lower })));
        }
      }

      // ── Volume overlay on MAIN chart (same instance = perfect alignment) ─
      if (showVolume) {
        const volSeries = main.addSeries(HistogramSeries, {
          priceScaleId: 'volume',
          priceLineVisible: false,
          lastValueVisible: false,
          priceFormat: { type: 'volume' },
          color: 'rgba(38,166,154,0.4)',
        });
        volSeries.priceScale().applyOptions({
          scaleMargins: { top: 0.8, bottom: 0 },
          borderVisible: false,
        });
        volSeries.setData(calcVolume(data) as any);
      }

      main.timeScale().fitContent();

      // ── OHLCV + RSI/MACD legend via crosshair subscription ───────────────
      const ohlcvMap = new Map(data.map((d) => [String(d.time), d]));

      const rsiData  = showRSI  ? calcRSI(data, 14)  : [];
      const macdData = showMACD ? calcMACD(data)      : [];
      const rsiMap   = new Map(rsiData.map((d) => [String(d.time), d.value]));
      const macdMap  = new Map(macdData.map((d) => [String(d.time), d]));

      main.subscribeCrosshairMove((param) => {
        if (!param.time) {
          setLegend({ o: lastBar.open, h: lastBar.high, l: lastBar.low, c: lastBar.close, v: lastBar.volume });
          setRsiValue(null);
          setMacdValues(null);
          return;
        }
        const key = String(param.time);
        const d = ohlcvMap.get(key);
        if (d) setLegend({ o: d.open, h: d.high, l: d.low, c: d.close, v: d.volume });

        if (showRSI) {
          const rsi = rsiMap.get(key);
          setRsiValue(rsi !== undefined ? rsi : null);
        }
        if (showMACD) {
          const m = macdMap.get(key);
          setMacdValues(m ? { macd: m.macd, signal: m.signal, histogram: m.histogram } : null);
        }
      });

      // ── RSI sub-chart ────────────────────────────────────────────────────
      if (showRSI && rsiRef.current) {
        const rsiChart = createChart(rsiRef.current, {
          ...SUB_THEME,
          width: rsiRef.current.clientWidth,
          height: 150,
          rightPriceScale: { ...SUB_THEME.rightPriceScale, scaleMargins: { top: 0.1, bottom: 0.1 } },
        });
        allCharts.push(rsiChart);
        subCharts.push(rsiChart);

        rsiChart.addSeries(LineSeries, { color: '#7E57C2', lineWidth: 2, priceLineVisible: false })
          .setData(rsiData as any);

        if (rsiData.length > 0) {
          const ref = { lineWidth: 1 as const, lineStyle: 2, lastValueVisible: false, priceLineVisible: false };
          rsiChart.addSeries(LineSeries, { ...ref, color: 'rgba(239,83,80,0.5)' })
            .setData(rsiData.map((d) => ({ time: d.time as Time, value: 70 })));
          rsiChart.addSeries(LineSeries, { ...ref, color: 'rgba(38,166,154,0.5)' })
            .setData(rsiData.map((d) => ({ time: d.time as Time, value: 30 })));
        }
      }

      // ── MACD sub-chart ───────────────────────────────────────────────────
      if (showMACD && macdRef.current) {
        const macdChart = createChart(macdRef.current, {
          ...SUB_THEME,
          width: macdRef.current.clientWidth,
          height: 150,
        });
        allCharts.push(macdChart);
        subCharts.push(macdChart);

        if (macdData.length > 0) {
          macdChart.addSeries(HistogramSeries, { priceLineVisible: false, lastValueVisible: false })
            .setData(macdData.map((d) => ({
              time: d.time as Time,
              value: d.histogram,
              color: d.histogram >= 0 ? 'rgba(38,166,154,0.6)' : 'rgba(239,83,80,0.6)',
            })));
          macdChart.addSeries(LineSeries, { color: '#2962FF', lineWidth: 2, priceLineVisible: false, lastValueVisible: false })
            .setData(macdData.map((d) => ({ time: d.time as Time, value: d.macd })));
          macdChart.addSeries(LineSeries, { color: '#FF6D00', lineWidth: 2, priceLineVisible: false, lastValueVisible: false })
            .setData(macdData.map((d) => ({ time: d.time as Time, value: d.signal })));
        }
      }

      // ── Sync sub-charts to main chart (time-based) ───────────────────────
      const syncOnce = () => {
        const range = main.timeScale().getVisibleRange();
        if (range) {
          subCharts.forEach((c) => c.timeScale().setVisibleRange(range));
        } else {
          timerId = setTimeout(syncOnce, 30);
        }
      };
      timerId = setTimeout(syncOnce, 0);

      main.timeScale().subscribeVisibleTimeRangeChange((range) => {
        if (range) subCharts.forEach((c) => c.timeScale().setVisibleRange(range));
      });

      // ── Resize (width for all charts, height for main only) ─────────────
      const ro = new ResizeObserver((entries) => {
        const { width, height } = entries[0]?.contentRect ?? {};
        if (width) allCharts.forEach((c) => c.applyOptions({ width }));
        if (height) main.applyOptions({ height });
      });
      ro.observe(mainRef.current);

      return () => {
        clearTimeout(timerId);
        ro.disconnect();
        allCharts.forEach((c) => c.remove());
      };

    } catch {
      setRenderError(true);
    }
  }, [data, chartType, JSON.stringify(indicators)]);

  if (renderError) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0f0f1a] rounded-lg">
        <p className="text-[#8a8a9a]">Failed to render chart. Try a different timeframe.</p>
      </div>
    );
  }
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0f0f1a] rounded-lg">
        <p className="text-[#8a8a9a]">No chart data available</p>
      </div>
    );
  }

  const isUp = legend ? legend.c >= legend.o : true;
  const priceColor = isUp ? 'text-[#26A69A]' : 'text-[#EF5350]';

  return (
    <div className="h-full flex flex-col">
      {/* Main chart — fills all remaining space */}
      <div className="relative flex-1 min-h-0">
        {legend && (
          <div className="absolute top-2 left-2 z-10 pointer-events-none flex items-center gap-2 text-[11px] font-medium bg-[#0f0f1a]/80 rounded px-2 py-1 backdrop-blur-sm">
            <span className="text-[#5a5a7a]">O</span>
            <span className={priceColor}>{legend.o.toFixed(2)}</span>
            <span className="text-[#5a5a7a]">H</span>
            <span className={priceColor}>{legend.h.toFixed(2)}</span>
            <span className="text-[#5a5a7a]">L</span>
            <span className={priceColor}>{legend.l.toFixed(2)}</span>
            <span className="text-[#5a5a7a]">C</span>
            <span className={priceColor}>{legend.c.toFixed(2)}</span>
            {showVolume && (
              <>
                <span className="text-[#5a5a7a]">V</span>
                <span className="text-[#8a8a9a]">{formatLargeNumber(legend.v)}</span>
              </>
            )}
          </div>
        )}
        <div ref={mainRef} className="w-full h-full rounded-lg overflow-hidden" />
      </div>

      {/* RSI sub-chart — fixed height at bottom */}
      {showRSI && (
        <div className="mt-1 h-[130px] shrink-0 relative">
          <div className="absolute top-1.5 left-2 z-10 pointer-events-none flex items-center gap-1.5 text-[11px] font-medium">
            <span className="text-[#7E57C2]">RSI(14)</span>
            {rsiValue != null && (
              <span className={
                rsiValue > 70 ? 'text-[#EF5350]' : rsiValue < 30 ? 'text-[#26A69A]' : 'text-[#8a8a9a]'
              }>
                {rsiValue.toFixed(2)}
              </span>
            )}
          </div>
          <div ref={rsiRef} className="w-full h-full rounded-lg overflow-hidden" />
        </div>
      )}

      {/* MACD sub-chart — fixed height at bottom */}
      {showMACD && (
        <div className="mt-1 h-[130px] shrink-0 relative">
          <div className="absolute top-1.5 left-2 z-10 pointer-events-none flex items-center gap-2 text-[11px] font-medium">
            <span className="text-[#5a5a7a]">MACD(12,26,9)</span>
            {macdValues && (
              <>
                <span className="text-[#2962FF]">{macdValues.macd.toFixed(2)}</span>
                <span className="text-[#FF6D00]">{macdValues.signal.toFixed(2)}</span>
                <span className={macdValues.histogram >= 0 ? 'text-[#26A69A]' : 'text-[#EF5350]'}>
                  {macdValues.histogram.toFixed(2)}
                </span>
              </>
            )}
          </div>
          <div ref={macdRef} className="w-full h-full rounded-lg overflow-hidden" />
        </div>
      )}
    </div>
  );
}

export default function Chart(props: ChartProps) {
  return (
    <ChartErrorBoundary>
      <ChartInner {...props} />
    </ChartErrorBoundary>
  );
}
