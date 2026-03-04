import type { OHLCV } from '../types/market';

export interface IndicatorPoint {
  time: string | number;
  value: number;
}

/** Simple Moving Average */
export function calcSMA(data: OHLCV[], period: number): IndicatorPoint[] {
  const result: IndicatorPoint[] = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    result.push({ time: data[i].time, value: sum / period });
  }
  return result;
}

/** Exponential Moving Average */
export function calcEMA(data: OHLCV[], period: number): IndicatorPoint[] {
  if (data.length < period) return [];
  const k = 2 / (period + 1);
  const result: IndicatorPoint[] = [];

  // Seed with SMA
  let sum = 0;
  for (let i = 0; i < period; i++) sum += data[i].close;
  let ema = sum / period;
  result.push({ time: data[period - 1].time, value: ema });

  for (let i = period; i < data.length; i++) {
    ema = data[i].close * k + ema * (1 - k);
    result.push({ time: data[i].time, value: ema });
  }
  return result;
}

/** Bollinger Bands */
export interface BollingerPoint {
  time: string | number;
  upper: number;
  middle: number;
  lower: number;
}

export function calcBollingerBands(data: OHLCV[], period = 20, mult = 2): BollingerPoint[] {
  const result: BollingerPoint[] = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) sum += data[i - j].close;
    const mean = sum / period;

    let sqSum = 0;
    for (let j = 0; j < period; j++) sqSum += (data[i - j].close - mean) ** 2;
    const std = Math.sqrt(sqSum / period);

    result.push({
      time: data[i].time,
      upper: mean + mult * std,
      middle: mean,
      lower: mean - mult * std,
    });
  }
  return result;
}

/** RSI (Relative Strength Index) */
export function calcRSI(data: OHLCV[], period = 14): IndicatorPoint[] {
  if (data.length < period + 1) return [];
  const result: IndicatorPoint[] = [];

  let avgGain = 0;
  let avgLoss = 0;

  // First average
  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change > 0) avgGain += change;
    else avgLoss += Math.abs(change);
  }
  avgGain /= period;
  avgLoss /= period;

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  result.push({ time: data[period].time, value: 100 - 100 / (1 + rs) });

  // Smoothed RSI
  for (let i = period + 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    result.push({ time: data[i].time, value: rsi });
  }
  return result;
}

/** MACD */
export interface MACDPoint {
  time: string | number;
  macd: number;
  signal: number;
  histogram: number;
}

export function calcMACD(
  data: OHLCV[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): MACDPoint[] {
  const fastEMA = calcEMA(data, fastPeriod);
  const slowEMA = calcEMA(data, slowPeriod);

  // Align by time
  const slowTimeSet = new Set(slowEMA.map((d) => String(d.time)));
  const fastAligned = fastEMA.filter((d) => slowTimeSet.has(String(d.time)));
  const slowMap = new Map(slowEMA.map((d) => [String(d.time), d.value]));

  const macdLine: IndicatorPoint[] = fastAligned.map((d) => ({
    time: d.time,
    value: d.value - (slowMap.get(String(d.time)) ?? 0),
  }));

  if (macdLine.length < signalPeriod) return [];

  // Signal line = EMA of MACD line
  const k = 2 / (signalPeriod + 1);
  let signalEma = 0;
  for (let i = 0; i < signalPeriod; i++) signalEma += macdLine[i].value;
  signalEma /= signalPeriod;

  const result: MACDPoint[] = [];
  result.push({
    time: macdLine[signalPeriod - 1].time,
    macd: macdLine[signalPeriod - 1].value,
    signal: signalEma,
    histogram: macdLine[signalPeriod - 1].value - signalEma,
  });

  for (let i = signalPeriod; i < macdLine.length; i++) {
    signalEma = macdLine[i].value * k + signalEma * (1 - k);
    result.push({
      time: macdLine[i].time,
      macd: macdLine[i].value,
      signal: signalEma,
      histogram: macdLine[i].value - signalEma,
    });
  }
  return result;
}

/** Volume as histogram data */
export interface VolumePoint {
  time: string | number;
  value: number;
  color: string;
}

export function calcVolume(data: OHLCV[]): VolumePoint[] {
  return data.map((d) => ({
    time: d.time,
    value: d.volume,
    color: d.close >= d.open ? 'rgba(0,200,83,0.4)' : 'rgba(255,53,71,0.4)',
  }));
}

// --- Indicator Registry ---

export type IndicatorId = 'sma20' | 'sma50' | 'sma200' | 'ema12' | 'ema26' | 'bollinger' | 'rsi' | 'macd' | 'volume';

export type IndicatorCategory = 'overlay' | 'oscillator';

export interface IndicatorConfig {
  id: IndicatorId;
  label: string;
  category: IndicatorCategory;
  color?: string;
}

export const INDICATORS: IndicatorConfig[] = [
  { id: 'sma20', label: 'SMA (20)', category: 'overlay', color: '#E2CC00' },
  { id: 'sma50', label: 'SMA (50)', category: 'overlay', color: '#FF6D00' },
  { id: 'sma200', label: 'SMA (200)', category: 'overlay', color: '#2962FF' },
  { id: 'ema12', label: 'EMA (12)', category: 'overlay', color: '#00BCD4' },
  { id: 'ema26', label: 'EMA (26)', category: 'overlay', color: '#AB47BC' },
  { id: 'bollinger', label: 'Bollinger Bands', category: 'overlay', color: '#2962FF' },
  { id: 'rsi', label: 'RSI (14)', category: 'oscillator' },
  { id: 'macd', label: 'MACD', category: 'oscillator' },
  { id: 'volume', label: 'Volume', category: 'oscillator' },
];
