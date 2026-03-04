export const TIMEFRAMES = [
  { label: '5m',  period: '1d',  interval: '5m'  },
  { label: '15m', period: '5d',  interval: '15m' },
  { label: '30m', period: '1mo', interval: '30m' },
  { label: '1H',  period: '3mo', interval: '60m' },
  { label: '1D',  period: '1y',  interval: '1d'  },
  { label: '1W',  period: '2y',  interval: '1wk' },
  { label: '1M',  period: '5y',  interval: '1mo' },
  { label: 'MAX', period: 'max', interval: '1mo' },
];

export const INDICES = [
  { symbol: '^NSEI', name: 'NIFTY 50' },
  { symbol: '^BSESN', name: 'SENSEX' },
  { symbol: '^NSEBANK', name: 'Bank Nifty' },
];
