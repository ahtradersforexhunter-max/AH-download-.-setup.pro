import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  Maximize2,
  Minimize2,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  CHART_SYMBOLS,
  MARKET_SYMBOLS,
  TIMEFRAMES,
  type MarketSymbol,
  type Timeframe,
} from '../data/platformData';

interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const TF_SECONDS: Record<Timeframe, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1H': 3600,
  '4H': 14400,
  '1D': 86400,
};

const BINANCE_INTERVAL: Record<Timeframe, string> = {
  '1m': '1m',
  '5m': '5m',
  '15m': '15m',
  '30m': '30m',
  '1H': '1h',
  '4H': '4h',
  '1D': '1d',
};

function generateDemoCandles(
  basePrice: number,
  volatility: number,
  tf: Timeframe,
  count = 130,
): Candle[] {
  const step = TF_SECONDS[tf] * 1000;
  const now = Math.floor(Date.now() / step) * step;
  const candles: Candle[] = [];

  // Seed a realistic trending-and-pullback path ending near basePrice
  let price = basePrice * (1 - volatility * 8);
  const driftPerBar = (basePrice - price) / count;
  for (let i = count - 1; i >= 0; i--) {
    const t = now - i * step;
    const wave = Math.sin(i * 0.21) * basePrice * volatility * 0.55;
    const open = price;
    const shock = (Math.random() - 0.485) * basePrice * volatility * 1.45;
    const close = Math.max(basePrice * 0.65, open + driftPerBar + wave * 0.14 + shock);
    const wickUp = Math.random() * basePrice * volatility * 0.85;
    const wickDown = Math.random() * basePrice * volatility * 0.85;
    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDown;
    const volume =
      Math.abs(close - open) / (basePrice * volatility + 1e-9) * 420 +
      140 +
      Math.random() * 260;

    candles.push({time: t, open, high, low, close, volume});
    price = close;
  }
  return candles;
}

function calcEMA(candles: Candle[], period: number): Array<number | null> {
  if (candles.length === 0) return [];
  const k = 2 / (period + 1);
  const result: Array<number | null> = new Array(candles.length).fill(null);
  let sum = 0;
  for (let i = 0; i < candles.length; i++) {
    const close = candles[i].close;
    if (i < period - 1) {
      sum += close;
      result[i] = null;
    } else if (i === period - 1) {
      sum += close;
      result[i] = sum / period;
    } else {
      const prev = result[i - 1] ?? close;
      result[i] = close * k + prev * (1 - k);
    }
  }
  return result;
}

interface LiveChartEngineProps {
  externalSymbol?: MarketSymbol | null;
}

export function LiveChartEngine({externalSymbol}: LiveChartEngineProps) {
  const [symbol, setSymbol] = useState<MarketSymbol>('XAUUSD');
  const [timeframe, setTimeframe] = useState<Timeframe>('5m');
  const [showEma20, setShowEma20] = useState(true);
  const [showEma50, setShowEma50] = useState(true);
  const [showEma100, setShowEma100] = useState(true);
  const [showEma200, setShowEma200] = useState(true);
  const [showSR, setShowSR] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [candles, setCandles] = useState<Candle[]>([]);
  const [feedMode, setFeedMode] = useState<'LIVE · Binance' | 'DEMO / SIMULATED'>(
    'DEMO / SIMULATED',
  );
  const [isLoading, setIsLoading] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [viewCount, setViewCount] = useState(82);
  const [offsetRight, setOffsetRight] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStateRef = useRef<{dragging: boolean; startX: number; startOffset: number}>({
    dragging: false,
    startX: 0,
    startOffset: 0,
  });

  useEffect(() => {
    if (externalSymbol && CHART_SYMBOLS.includes(externalSymbol)) {
      setSymbol(externalSymbol);
    }
  }, [externalSymbol]);

  const config = useMemo(
    () => MARKET_SYMBOLS.find((m) => m.symbol === symbol) ?? MARKET_SYMBOLS[0],
    [symbol],
  );

  // Load real Binance klines for crypto pairs when reachable; otherwise clearly labelled DEMO candles
  const loadData = useCallback(async () => {
    setOffsetRight(0);
    setHoverIdx(null);

    if (!config.binanceSymbol) {
      setFeedMode('DEMO / SIMULATED');
      setCandles(generateDemoCandles(config.basePrice, config.volatility, timeframe, 220));
      return;
    }

    setIsLoading(true);
    try {
      const interval = BINANCE_INTERVAL[timeframe];
      const url = `https://api.binance.com/api/v3/klines?symbol=${config.binanceSymbol}&interval=${interval}&limit=220`;
      const res = await fetch(url, {signal: AbortSignal.timeout(4500)});
      if (!res.ok) throw new Error('Binance REST unavailable');
      const raw = (await res.json()) as Array<
        [number, string, string, string, string, string, ...unknown[]]
      >;
      const parsed: Candle[] = raw.map((row) => ({
        time: row[0],
        open: parseFloat(row[1]),
        high: parseFloat(row[2]),
        low: parseFloat(row[3]),
        close: parseFloat(row[4]),
        volume: parseFloat(row[5]),
      }));
      if (parsed.length < 20) throw new Error('Insufficient bars');
      setCandles(parsed);
      setFeedMode('LIVE · Binance');
    } catch {
      setFeedMode('DEMO / SIMULATED');
      setCandles(generateDemoCandles(config.basePrice, config.volatility, timeframe, 220));
    } finally {
      setIsLoading(false);
    }
  }, [config, timeframe]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Live updates: Binance WebSocket for genuine live crypto feeds
  useEffect(() => {
    if (feedMode !== 'LIVE · Binance' || !config.binanceSymbol) return;
    const stream = `${config.binanceSymbol.toLowerCase()}@kline_${BINANCE_INTERVAL[timeframe]}`;
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/ws/${stream}`);
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as {
            k?: {
              t: number;
              o: string;
              h: string;
              l: string;
              c: string;
              v: string;
            };
          };
          const k = payload.k;
          if (!k) return;
          const incoming: Candle = {
            time: k.t,
            open: parseFloat(k.o),
            high: parseFloat(k.h),
            low: parseFloat(k.l),
            close: parseFloat(k.c),
            volume: parseFloat(k.v),
          };
          setCandles((prev) => {
            if (prev.length === 0) return [incoming];
            const last = prev[prev.length - 1];
            if (last.time === incoming.time) {
              return [...prev.slice(0, -1), incoming];
            }
            return [...prev.slice(-239), incoming];
          });
        } catch {
          // ignore malformed packet
        }
      };
      ws.onerror = () => {
        setFeedMode('DEMO / SIMULATED');
      };
    } catch {
      setFeedMode('DEMO / SIMULATED');
    }
    return () => {
      if (ws) ws.close();
    };
  }, [feedMode, config.binanceSymbol, timeframe]);

  // Smooth ticking simulation ONLY when feedMode is DEMO / SIMULATED
  useEffect(() => {
    if (feedMode !== 'DEMO / SIMULATED') return;
    const stepMs = TF_SECONDS[timeframe] * 1000;
    let tickCount = 0;

    const id = window.setInterval(() => {
      tickCount += 1;
      setCandles((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const move = (Math.random() - 0.495) * config.basePrice * config.volatility * 0.42;
        const nextClose = Math.max(config.basePrice * 0.65, last.close + move);

        // Start a fresh candle periodically so the chart continuously progresses
        if (tickCount % 7 === 0) {
          const fresh: Candle = {
            time: last.time + stepMs,
            open: last.close,
            high: Math.max(last.close, nextClose),
            low: Math.min(last.close, nextClose),
            close: nextClose,
            volume: 85 + Math.random() * 210,
          };
          return [...prev.slice(-239), fresh];
        }

        const updated: Candle = {
          ...last,
          close: nextClose,
          high: Math.max(last.high, nextClose),
          low: Math.min(last.low, nextClose),
          volume: last.volume + Math.random() * 18,
        };
        return [...prev.slice(0, -1), updated];
      });
    }, 950);

    return () => window.clearInterval(id);
  }, [feedMode, config, timeframe]);

  // Compute EMAs & Support/Resistance levels
  const emas = useMemo(() => {
    return {
      ema20: calcEMA(candles, 20),
      ema50: calcEMA(candles, 50),
      ema100: calcEMA(candles, 100),
      ema200: calcEMA(candles, 200),
    };
  }, [candles]);

  const srLevels = useMemo(() => {
    if (candles.length < 30) return null;
    const sample = candles.slice(-90);
    const highs = sample.map((c) => c.high).sort((a, b) => b - a);
    const lows = sample.map((c) => c.low).sort((a, b) => a - b);
    const r2 = highs[Math.floor(highs.length * 0.04)];
    const r1 = highs[Math.floor(highs.length * 0.18)];
    const s1 = lows[Math.floor(lows.length * 0.18)];
    const s2 = lows[Math.floor(lows.length * 0.04)];
    return {r2, r1, s1, s2};
  }, [candles]);

  // Render crisp HiDPI canvas chart
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || candles.length === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = container.clientWidth;
    const height = isFullscreen ? Math.max(520, window.innerHeight - 210) : 440;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear with obsidian black
    ctx.fillStyle = '#070809';
    ctx.fillRect(0, 0, width, height);

    const padLeft = 10;
    const padRight = 84;
    const padTop = 20;
    const padBottom = 28;
    const chartW = Math.max(100, width - padLeft - padRight);
    const chartH = Math.max(120, height - padTop - padBottom);
    const volH = showVolume ? Math.floor(chartH * 0.2) : 0;
    const priceH = chartH - volH - (showVolume ? 8 : 0);

    const total = candles.length;
    const endIdx = Math.max(10, total - offsetRight);
    const startIdx = Math.max(0, endIdx - viewCount);
    const visible = candles.slice(startIdx, endIdx);
    if (visible.length === 0) return;

    let minP = Infinity;
    let maxP = -Infinity;
    let maxV = 0;

    for (let i = 0; i < visible.length; i++) {
      const c = visible[i];
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
      if (c.volume > maxV) maxV = c.volume;
    }

    if (showSR && srLevels) {
      [srLevels.s2, srLevels.r2].forEach((lvl) => {
        if (lvl > minP * 0.992 && lvl < maxP * 1.008) {
          minP = Math.min(minP, lvl);
          maxP = Math.max(maxP, lvl);
        }
      });
    }

    const pPad = (maxP - minP) * 0.08 || config.basePrice * 0.005;
    minP -= pPad;
    maxP += pPad;
    const pRange = maxP - minP || 1;

    const priceToY = (p: number) => padTop + ((maxP - p) / pRange) * priceH;
    const slotW = chartW / visible.length;
    const bodyW = Math.max(2, Math.floor(slotW * 0.62));

    // Grid lines (subtle institutional hairline)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#737984';

    const rows = 6;
    for (let r = 0; r <= rows; r++) {
      const y = padTop + (priceH / rows) * r;
      const p = maxP - (pRange / rows) * r;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillText(p.toFixed(config.decimals), width - padRight + 8, y + 4);
    }

    const xStep = Math.max(1, Math.floor(visible.length / 7));
    for (let i = 0; i < visible.length; i += xStep) {
      const x = padLeft + i * slotW + slotW / 2;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, height - padBottom);
      ctx.stroke();

      const d = new Date(visible[i].time);
      const label =
        timeframe === '1D'
          ? d.toLocaleDateString([], {month: 'short', day: 'numeric'})
          : d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
      ctx.textAlign = 'center';
      ctx.fillText(label, x, height - 9);
    }

    // Support & Resistance levels
    if (showSR && srLevels) {
      const levels = [
        {label: 'R2', val: srLevels.r2, color: 'rgba(234, 57, 67, 0.55)'},
        {label: 'R1', val: srLevels.r1, color: 'rgba(216, 179, 63, 0.5)'},
        {label: 'S1', val: srLevels.s1, color: 'rgba(216, 179, 63, 0.5)'},
        {label: 'S2', val: srLevels.s2, color: 'rgba(22, 199, 132, 0.55)'},
      ];
      ctx.save();
      ctx.setLineDash([4, 4]);
      for (const lvl of levels) {
        const y = priceToY(lvl.val);
        if (y < padTop || y > padTop + priceH) continue;
        ctx.strokeStyle = lvl.color;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();

        ctx.fillStyle = lvl.color;
        ctx.textAlign = 'right';
        ctx.fillText(
          `${lvl.label} ${lvl.val.toFixed(config.decimals)}`,
          width - padRight - 6,
          y - 4,
        );
      }
      ctx.restore();
    }

    // Volume histogram
    if (showVolume && maxV > 0) {
      const volBaseY = padTop + chartH;
      for (let i = 0; i < visible.length; i++) {
        const c = visible[i];
        const x = padLeft + i * slotW + (slotW - bodyW) / 2;
        const barH = Math.max(2, (c.volume / maxV) * volH);
        const bullish = c.close >= c.open;
        ctx.fillStyle = bullish
          ? 'rgba(22, 199, 132, 0.30)'
          : 'rgba(234, 57, 67, 0.30)';
        ctx.fillRect(x, volBaseY - barH, bodyW, barH);
      }
    }

    // Candlesticks
    for (let i = 0; i < visible.length; i++) {
      const c = visible[i];
      const cx = padLeft + i * slotW + slotW / 2;
      const bullish = c.close >= c.open;
      const color = bullish ? '#16C784' : '#EA3943';

      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, yHigh);
      ctx.lineTo(cx, yLow);
      ctx.stroke();

      const top = Math.min(yOpen, yClose);
      const rectH = Math.max(1.5, Math.abs(yClose - yOpen));
      ctx.fillStyle = color;
      ctx.fillRect(cx - bodyW / 2, top, bodyW, rectH);
    }

    // EMA helper
    const drawEma = (series: Array<number | null>, color: string, widthPx = 1.5) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < visible.length; i++) {
        const val = series[startIdx + i];
        if (val == null) continue;
        const x = padLeft + i * slotW + slotW / 2;
        const y = priceToY(val);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      if (started) ctx.stroke();
    };

    if (showEma20) drawEma(emas.ema20, '#F3D36A', 1.4);
    if (showEma50) drawEma(emas.ema50, '#D8B33F', 1.4);
    if (showEma100) drawEma(emas.ema100, '#38BDF8', 1.4);
    if (showEma200) drawEma(emas.ema200, '#9CA3AF', 1.5);

    // Live price horizontal line + tag
    const lastCandle = candles[candles.length - 1];
    const lastY = priceToY(lastCandle.close);
    if (lastY >= padTop && lastY <= padTop + priceH) {
      ctx.save();
      ctx.strokeStyle = '#D8B33F';
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, lastY);
      ctx.lineTo(width - padRight, lastY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#D8B33F';
      ctx.fillRect(width - padRight + 2, lastY - 9, padRight - 6, 18);
      ctx.fillStyle = '#050606';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        lastCandle.close.toFixed(config.decimals),
        width - padRight + 7,
        lastY + 3.5,
      );
    }

    // Hover crosshair
    if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < visible.length) {
      const c = visible[hoverIdx];
      const cx = padLeft + hoverIdx * slotW + slotW / 2;
      const cy = priceToY(c.close);

      ctx.save();
      ctx.strokeStyle = 'rgba(216, 179, 63, 0.35)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, padTop);
      ctx.lineTo(cx, height - padBottom);
      ctx.moveTo(padLeft, cy);
      ctx.lineTo(width - padRight, cy);
      ctx.stroke();
      ctx.restore();
    }
  }, [
    candles,
    emas,
    srLevels,
    showEma20,
    showEma50,
    showEma100,
    showEma200,
    showSR,
    showVolume,
    viewCount,
    offsetRight,
    hoverIdx,
    config,
    timeframe,
    isFullscreen,
  ]);

  // Handle pointer move / pan / wheel zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;

    if (dragStateRef.current.dragging) {
      const dx = x - dragStateRef.current.startX;
      const barsShift = Math.round(dx / 8);
      const maxOffset = Math.max(0, candles.length - 20);
      setOffsetRight(
        Math.min(maxOffset, Math.max(0, dragStateRef.current.startOffset + barsShift)),
      );
      return;
    }

    const chartW = rect.width - 94;
    const endIdx = Math.max(10, candles.length - offsetRight);
    const startIdx = Math.max(0, endIdx - viewCount);
    const visLen = Math.max(1, endIdx - startIdx);
    const idx = Math.floor(((x - 10) / chartW) * visLen);
    if (idx >= 0 && idx < visLen) setHoverIdx(idx);
    else setHoverIdx(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 8 : -8;
    setViewCount((prev) => Math.min(180, Math.max(28, prev + delta)));
  };

  const latest = candles[candles.length - 1];
  const first = candles[0];
  const changePct =
    latest && first ? ((latest.close - first.open) / first.open) * 100 : config.baseChange24h;
  const isUp = changePct >= 0;
  const bid = latest ? latest.close - config.spread / 2 : config.basePrice - config.spread / 2;
  const ask = latest ? latest.close + config.spread / 2 : config.basePrice + config.spread / 2;

  const endIdx = Math.max(10, candles.length - offsetRight);
  const startIdx = Math.max(0, endIdx - viewCount);
  const activeCandle =
    hoverIdx !== null ? candles[startIdx + hoverIdx] ?? latest : latest;

  const isLive = feedMode === 'LIVE · Binance';

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[100] bg-[#050505] p-4 sm:p-6 flex flex-col'
          : 'ah-gold-frame rounded-xl border border-[#D4AF37]/40 bg-[#070707] overflow-hidden shadow-[0_32px_90px_-24px_rgba(212,175,55,0.22)]'
      }
    >
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#1D1F23] bg-[#0C0D0F]">
        {/* Symbol tabs */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full">
          {CHART_SYMBOLS.map((sym) => {
            const active = sym === symbol;
            return (
              <button
                key={sym}
                type="button"
                onClick={() => setSymbol(sym)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#D8B33F] text-[#050606]'
                    : 'text-[#A6ABB4] hover:text-[#F2F3F5] hover:bg-[#17191C]'
                }`}
              >
                {sym}
              </button>
            );
          })}
        </div>

        {/* Status + actions */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Activity
              className={`h-3.5 w-3.5 ${isLive ? 'text-[#16C784]' : 'text-[#D8B33F]'}`}
            />
            <span className={isLive ? 'text-[#16C784]' : 'text-[#F3D36A]'}>
              {feedMode}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            aria-label="Refresh chart data"
            className="p-1.5 rounded-md border border-[#24272B] text-[#A6ABB4] hover:text-[#F3D36A] hover:border-[#D8B33F]/50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? 'Exit fullscreen chart' : 'Fullscreen chart'}
            className="p-1.5 rounded-md border border-[#24272B] text-[#A6ABB4] hover:text-[#F3D36A] hover:border-[#D8B33F]/50 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Price & OHLC telemetry strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 border-b border-[#181A1E] bg-[#08090A]">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <div>
            <span className="font-display font-bold text-lg text-[#F5F5F7]">
              {symbol}
            </span>
            <span className="ml-2 text-xs text-[#8E939C]">{config.name}</span>
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#F3D36A]">
            {latest ? latest.close.toFixed(config.decimals) : config.basePrice.toFixed(config.decimals)}
          </div>
          <div
            className={`inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${
              isUp ? 'text-[#16C784]' : 'text-[#EA3943]'
            }`}
          >
            {isUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {isUp ? '+' : ''}
            {changePct.toFixed(2)}%
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs tabular-nums">
          <span>
            <span className="text-[#7A7F88]">Bid </span>
            <span className="text-[#16C784]">{bid.toFixed(config.decimals)}</span>
          </span>
          <span>
            <span className="text-[#7A7F88]">Ask </span>
            <span className="text-[#EA3943]">{ask.toFixed(config.decimals)}</span>
          </span>
          <span>
            <span className="text-[#7A7F88]">Spread </span>
            <span className="text-[#E5E7EB]">{config.spread.toFixed(config.decimals)}</span>
          </span>
          {activeCandle && (
            <span className="hidden lg:inline-flex items-center gap-3 text-[#9CA3AF] border-l border-[#1F2124] pl-4">
              <span>O {activeCandle.open.toFixed(config.decimals)}</span>
              <span>H {activeCandle.high.toFixed(config.decimals)}</span>
              <span>L {activeCandle.low.toFixed(config.decimals)}</span>
              <span>C {activeCandle.close.toFixed(config.decimals)}</span>
            </span>
          )}
        </div>
      </div>

      {/* Timeframes & Indicators bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-[#181A1E] bg-[#0A0B0C]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                tf === timeframe
                  ? 'bg-[#D8B33F]/15 text-[#F3D36A] border border-[#D8B33F]/50'
                  : 'text-[#8E939C] hover:text-[#F2F3F5] border border-transparent'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {[
            {label: 'EMA 20', active: showEma20, toggle: () => setShowEma20((v) => !v), color: '#F3D36A'},
            {label: 'EMA 50', active: showEma50, toggle: () => setShowEma50((v) => !v), color: '#D8B33F'},
            {label: 'EMA 100', active: showEma100, toggle: () => setShowEma100((v) => !v), color: '#38BDF8'},
            {label: 'EMA 200', active: showEma200, toggle: () => setShowEma200((v) => !v), color: '#9CA3AF'},
            {label: 'S/R', active: showSR, toggle: () => setShowSR((v) => !v), color: '#D8B33F'},
            {label: 'Volume', active: showVolume, toggle: () => setShowVolume((v) => !v), color: '#16C784'},
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                item.active
                  ? 'border-[#D8B33F]/40 bg-[#141618] text-[#F2F3F5]'
                  : 'border-[#1E2024] text-[#6B7079] hover:text-[#B6BAC2]'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{backgroundColor: item.active ? item.color : '#3F444C'}}
              />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas Container */}
      <div
        ref={containerRef}
        className={`relative w-full select-none ${isFullscreen ? 'flex-1 min-h-0' : ''}`}
      >
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            setHoverIdx(null);
            dragStateRef.current.dragging = false;
          }}
          onMouseDown={(e) => {
            dragStateRef.current = {
              dragging: true,
              startX: e.clientX - e.currentTarget.getBoundingClientRect().left,
              startOffset: offsetRight,
            };
          }}
          onMouseUp={() => {
            dragStateRef.current.dragging = false;
          }}
          onWheel={handleWheel}
          className="block w-full touch-none"
        />
        <div className="px-4 py-2 border-t border-[#181A1E] bg-[#080909] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7A7F88]">
          <span>Drag to pan · Scroll to zoom · Hover candles for OHLC values</span>
          <span>
            {isLive
              ? 'Live crypto stream via Binance public API.'
              : 'DEMO / SIMULATED candles for preview only — launch the trading app for authorized live feeds.'}
          </span>
        </div>
      </div>
    </div>
  );
}
