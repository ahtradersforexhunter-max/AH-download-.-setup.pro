import {useEffect, useMemo, useState} from 'react';
import {Activity, TrendingDown, TrendingUp} from 'lucide-react';
import {MARKET_SYMBOLS, type TickerSymbol} from '../data/platformData';

interface TickerState {
  price: number;
  change24h: number;
  source: 'LIVE · Binance' | 'DEMO';
  updatedAt: number;
}

function buildInitialTickerState(): Record<TickerSymbol, TickerState> {
  const now = Date.now();
  return MARKET_SYMBOLS.reduce(
    (acc, item) => {
      acc[item.symbol] = {
        price: item.basePrice,
        change24h: item.baseChange24h,
        source: 'DEMO',
        updatedAt: now,
      };
      return acc;
    },
    {} as Record<TickerSymbol, TickerState>,
  );
}

export function MarketTicker({
  onSelectSymbol,
}: {
  onSelectSymbol?: (symbol: TickerSymbol) => void;
}) {
  const [tickers, setTickers] = useState<Record<TickerSymbol, TickerState>>(
    buildInitialTickerState,
  );
  const [liveCryptoActive, setLiveCryptoActive] = useState(false);

  // Attempt genuine Binance public 24hr ticker feed for BTC & ETH; fall back cleanly to DEMO
  useEffect(() => {
    let active = true;
    let timer: number | undefined;

    const fetchBinance = async () => {
      try {
        const res = await fetch(
          'https://api.binance.com/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22%5D',
          {signal: AbortSignal.timeout(4000)},
        );
        if (!res.ok) throw new Error('Feed unavailable');
        const data = (await res.json()) as Array<{
          symbol: string;
          lastPrice: string;
          priceChangePercent: string;
        }>;
        if (!active || !Array.isArray(data)) return;

        const now = Date.now();
        setLiveCryptoActive(true);
        setTickers((prev) => {
          const next = {...prev};
          for (const row of data) {
            if (row.symbol === 'BTCUSDT') {
              next.BTCUSD = {
                price: parseFloat(row.lastPrice),
                change24h: parseFloat(row.priceChangePercent),
                source: 'LIVE · Binance',
                updatedAt: now,
              };
            }
            if (row.symbol === 'ETHUSDT') {
              next.ETHUSD = {
                price: parseFloat(row.lastPrice),
                change24h: parseFloat(row.priceChangePercent),
                source: 'LIVE · Binance',
                updatedAt: now,
              };
            }
          }
          return next;
        });
      } catch {
        if (active) setLiveCryptoActive(false);
      }
    };

    void fetchBinance();
    timer = window.setInterval(() => void fetchBinance(), 12000);

    return () => {
      active = false;
      if (timer) window.clearInterval(timer);
    };
  }, []);

  // Gentle simulated micro-ticks strictly for DEMO-labelled instruments
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setTickers((prev) => {
        const next = {...prev};
        for (const cfg of MARKET_SYMBOLS) {
          const current = next[cfg.symbol];
          if (current.source !== 'DEMO') continue;
          const delta = (Math.random() - 0.5) * cfg.basePrice * cfg.volatility * 0.35;
          const nextPrice = Math.max(cfg.basePrice * 0.9, current.price + delta);
          const changeDrift = (delta / cfg.basePrice) * 100;
          next[cfg.symbol] = {
            price: nextPrice,
            change24h: current.change24h + changeDrift,
            source: 'DEMO',
            updatedAt: now,
          };
        }
        return next;
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const lastUpdateTime = useMemo(() => {
    const maxTs = Math.max(...Object.values(tickers).map((t) => t.updatedAt));
    return new Date(maxTs).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }, [tickers]);

  const items = [...MARKET_SYMBOLS, ...MARKET_SYMBOLS];

  return (
    <div className="relative w-full border-y border-[#D4AF37]/30 bg-[#080808]/95 overflow-hidden">
      <div className="flex items-center">
        {/* Status anchor on desktop */}
        <div className="hidden md:flex items-center gap-3 px-6 py-3 border-r border-[#D4AF37]/20 bg-[#0B0B0B] shrink-0 z-10 text-xs">
          <Activity
            className={`h-3.5 w-3.5 ${
              liveCryptoActive ? 'text-[#16C784]' : 'text-[#F2C94C]'
            }`}
          />
          <span className="font-mono text-[11px] tracking-wide text-[#F5F5F5] whitespace-nowrap">
            {liveCryptoActive ? 'LIVE CRYPTO + DEMO' : 'DEMO PREVIEW FEED'}
          </span>
          <span className="text-[#4B4431]">·</span>
          <span className="font-mono text-[11px] text-[#9A9A9A] tabular-nums whitespace-nowrap">
            {lastUpdateTime}
          </span>
        </div>

        {/* Scrolling ticker tape */}
        <div className="overflow-hidden flex-1 py-2.5">
          <div className="ah-ticker-track items-center">
            {items.map((cfg, idx) => {
              const state = tickers[cfg.symbol];
              const isUp = state.change24h >= 0;
              return (
                <button
                  key={`${cfg.symbol}-${idx}`}
                  type="button"
                  onClick={() => onSelectSymbol?.(cfg.symbol)}
                  className="inline-flex items-center gap-2.5 px-5 border-r border-[#1B1D20] hover:bg-[#101112] transition-colors whitespace-nowrap shrink-0 text-left"
                >
                  <span className="font-display font-semibold text-xs tracking-wide text-[#F2F3F5]">
                    {cfg.symbol}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#E5E7EB]">
                    {state.price.toLocaleString(undefined, {
                      minimumFractionDigits: cfg.decimals,
                      maximumFractionDigits: cfg.decimals,
                    })}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[11px] tabular-nums ${
                      isUp ? 'text-[#16C784]' : 'text-[#EA3943]'
                    }`}
                  >
                    {isUp ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {isUp ? '+' : ''}
                    {state.change24h.toFixed(2)}%
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-[#7A7F88]">
                    {state.source === 'LIVE · Binance' ? 'LIVE' : 'DEMO'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
