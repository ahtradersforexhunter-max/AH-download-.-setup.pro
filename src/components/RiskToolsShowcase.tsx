import {useMemo, useState} from 'react';
import {Calculator, ShieldCheck, TrendingUp} from 'lucide-react';

export function RiskToolsShowcase() {
  const [balance, setBalance] = useState(10000);
  const [riskPct, setRiskPct] = useState(1.0);
  const [stopPips, setStopPips] = useState(25);
  const [rrMultiple, setRrMultiple] = useState(2.5);
  const [direction, setDirection] = useState<'LONG' | 'SHORT'>('LONG');

  const metrics = useMemo(() => {
    const riskAmount = balance * (riskPct / 100);
    const rewardAmount = riskAmount * rrMultiple;
    // Standard Forex lot pip value ~$10/pip
    const lotSize = stopPips > 0 ? riskAmount / (stopPips * 10) : 0;
    return {
      riskAmount,
      rewardAmount,
      lotSize,
    };
  }, [balance, riskPct, stopPips, rrMultiple]);

  const equityPoints = '0,92 32,84 64,88 96,74 128,70 160,76 192,58 224,62 256,44 288,48 320,30 352,24 384,31 416,14';

  return (
    <div className="w-full rounded-xl border border-[#D4AF37]/40 bg-[#070707] p-5 sm:p-6 shadow-[0_24px_70px_-24px_rgba(212,175,55,0.18)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#D4AF37]/20">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-4 w-4 text-[#F2C94C]" />
          <span className="font-display font-semibold text-sm text-[#F5F5F5]">
            Interactive Position Size & R:R Planner
          </span>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#101010] border border-[#242014]">
          <button
            type="button"
            onClick={() => setDirection('LONG')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
              direction === 'LONG'
                ? 'bg-[#16C784] text-[#050505]'
                : 'text-[#8E939C] hover:text-[#F5F5F5]'
            }`}
          >
            LONG
          </button>
          <button
            type="button"
            onClick={() => setDirection('SHORT')}
            className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
              direction === 'SHORT'
                ? 'bg-[#EA3943] text-[#FFFFFF]'
                : 'text-[#8E939C] hover:text-[#F5F5F5]'
            }`}
          >
            SHORT
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#A6ABB4]">Account Balance</span>
              <span className="font-mono text-[#F2C94C] tabular-nums">
                ${balance.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={1000}
              max={100000}
              step={1000}
              value={balance}
              onChange={(e) => setBalance(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#A6ABB4]">Risk per Trade</span>
              <span className="font-mono text-[#F2C94C] tabular-nums">
                {riskPct.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={0.25}
              max={3}
              step={0.25}
              value={riskPct}
              onChange={(e) => setRiskPct(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#A6ABB4]">Stop-Loss Distance</span>
              <span className="font-mono text-[#F2C94C] tabular-nums">
                {stopPips} pips
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={stopPips}
              onChange={(e) => setStopPips(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#A6ABB4]">Target Risk-to-Reward</span>
              <span className="font-mono text-[#F2C94C] tabular-nums">
                1 : {rrMultiple.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={rrMultiple}
              onChange={(e) => setRrMultiple(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </label>
        </div>

        {/* Outputs & Visual R:R box */}
        <div className="flex flex-col justify-between gap-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-[#242014] bg-[#0E0E0E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#8E939C]">
                Est. Lot
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-[#F2C94C] tabular-nums">
                {metrics.lotSize.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg border border-[#EA3943]/30 bg-[#0E0E0E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#8E939C]">
                Max Risk
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-[#EA3943] tabular-nums">
                -${metrics.riskAmount.toFixed(0)}
              </div>
            </div>
            <div className="rounded-lg border border-[#16C784]/30 bg-[#0E0E0E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#8E939C]">
                Target
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-[#16C784] tabular-nums">
                +${metrics.rewardAmount.toFixed(0)}
              </div>
            </div>
          </div>

          {/* Visual R:R Zone Diagram */}
          <div className="rounded-lg border border-[#242014] bg-[#0A0A0A] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#A6ABB4]">
                {direction} Zone Allocation
              </span>
              <span className="text-[#D4AF37]">R:R 1:{rrMultiple.toFixed(1)}</span>
            </div>
            <div className="flex h-6 w-full overflow-hidden rounded">
              <div
                className="bg-[#EA3943]/35 border-r border-[#EA3943] flex items-center justify-center text-[10px] font-mono text-[#FCA5A5]"
                style={{width: `${(1 / (1 + rrMultiple)) * 100}%`}}
              >
                SL
              </div>
              <div
                className="bg-[#16C784]/30 flex items-center justify-center text-[10px] font-mono text-[#86EFAC]"
                style={{width: `${(rrMultiple / (1 + rrMultiple)) * 100}%`}}
              >
                TP ({rrMultiple.toFixed(1)}R)
              </div>
            </div>
          </div>

          {/* Illustrative Backtesting Equity Curve */}
          <div className="rounded-lg border border-[#242014] bg-[#0A0A0A] p-3.5">
            <div className="flex items-center justify-between text-[11px] mb-2">
              <span className="inline-flex items-center gap-1.5 text-[#D4AF37]">
                <TrendingUp className="h-3.5 w-3.5" />
                Illustrative Strategy Curve
              </span>
              <span className="font-mono text-[#7A7F88]">DEMO</span>
            </div>
            <svg viewBox="0 0 416 104" className="w-full h-16" aria-hidden="true">
              <defs>
                <linearGradient id="ahEqGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(212, 175, 55, 0.35)" />
                  <stop offset="100%" stopColor="rgba(212, 175, 55, 0)" />
                </linearGradient>
              </defs>
              <polygon
                points={`0,104 ${equityPoints} 416,104`}
                fill="url(#ahEqGrad)"
              />
              <polyline
                points={equityPoints}
                fill="none"
                stroke="#F2C94C"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1A1812] flex items-center gap-2 text-[11px] text-[#7A7F88]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
        <span>
          Standard FX lot formula ($10/pip) for illustration. Always verify contract specs
          for Gold, Indices, and Crypto on your broker.
        </span>
      </div>
    </div>
  );
}
