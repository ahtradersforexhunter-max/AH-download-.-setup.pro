import {
  Activity,
  Bot,
  BrainCircuit,
  CalendarClock,
  CandlestickChart,
  Cpu,
  Flame,
  Globe,
  Landmark,
  Layers,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {TECHNOLOGY_PILLARS} from '../data/platformData';
import {Reveal} from './Reveal';

const ICON_MAP: Record<string, typeof Activity> = {
  Activity,
  Layers,
  Landmark,
  Flame,
  Cpu,
  ShieldCheck,
  Globe,
  CalendarClock,
};

const CONFLUENCE_NODES = [
  {label: 'Market Structure', sub: 'BOS · CHoCH · HTF S&R', icon: CandlestickChart, y: 38},
  {label: 'Liquidity Sweeps', sub: 'BSL · SSL · Equal Highs/Lows', icon: Flame, y: 104},
  {label: 'EMA Alignment', sub: '8 · 13 · 16 · 20 · 50 · 100 · 200 · 500', icon: Activity, y: 170},
  {label: 'SMC / ICT Zones', sub: 'Order Blocks · FVG · Killzones', icon: Layers, y: 236},
  {label: 'Sentiment & COT', sub: 'CFTC Filings · G10 Matrix', icon: BrainCircuit, y: 302},
  {label: 'Macro Calendar', sub: 'CPI · PPI · FOMC (PKT / IST)', icon: CalendarClock, y: 368},
];

export function TradingTechnologySection() {
  return (
    <section
      id="technology"
      className="relative w-full py-20 lg:py-28 border-t border-[#D4AF37]/25 bg-[#0B0B0B] overflow-hidden"
    >
      {/* Subtle golden glow backdrop */}
      <div
        className="pointer-events-none absolute -top-24 right-1/4 w-[680px] h-[380px] rounded-full bg-[#D4AF37]/[0.07] blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#F2C94C] mb-3">
              Institutional Engineering
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl text-[#FFFFFF] tracking-tight text-balance">
              Powered by Advanced{' '}
              <span className="ah-gold-text">Trading Technology</span>
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#B3B3B3]">
              Built to combine real-time market feeds, multi-timeframe structure,
              liquidity awareness, and disciplined risk math inside one cohesive platform.
            </p>
          </div>
        </Reveal>

        {/* 8 Technology Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {TECHNOLOGY_PILLARS.map((pillar, idx) => {
            const Icon = ICON_MAP[pillar.iconName] ?? Activity;
            return (
              <Reveal key={pillar.title} delayMs={idx * 45}>
                <div className="group h-full rounded-xl border border-[#D4AF37]/25 bg-[#070707] p-6 transition-[border-color,transform] duration-200 hover:border-[#F2C94C]/70 hover:-translate-y-0.5">
                  <div className="h-11 w-11 rounded-lg border border-[#D4AF37]/45 bg-[#12100A] flex items-center justify-center text-[#F2C94C] mb-4 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.28)] transition-shadow">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-semibold text-base text-[#FFFFFF] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A8A8A8]">
                    {pillar.detail}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* AI Intelligence Confluence Flow */}
        <div id="ai-intelligence" className="scroll-mt-24">
          <Reveal>
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#050505] p-6 sm:p-10 shadow-[0_28px_80px_-28px_rgba(212,175,55,0.18)]">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#221E12]">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F2C94C] mb-2">
                    AI Intelligence Architecture
                  </p>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#FFFFFF]">
                    Six-layer confluence synthesis
                  </h3>
                </div>
                <p className="text-sm text-[#A8A8A8] max-w-md">
                  Every analytical signal passes through multiple independent market
                  filters before surfacing BUY, SELL, or WAIT guidance.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* 6 input layers */}
                <div className="lg:col-span-4 space-y-2.5">
                  {CONFLUENCE_NODES.map((node) => {
                    const Icon = node.icon;
                    return (
                      <div
                        key={node.label}
                        className="flex items-center gap-3 rounded-lg border border-[#D4AF37]/25 bg-[#0C0C0C] px-4 py-3 hover:border-[#F2C94C]/60 transition-colors"
                      >
                        <Icon className="h-4 w-4 text-[#F2C94C] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#FFFFFF] truncate">
                            {node.label}
                          </div>
                          <div className="text-[11px] text-[#9A9A9A] truncate">
                            {node.sub}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Animated Golden Data Flow SVG */}
                <div className="hidden lg:flex lg:col-span-4 items-center justify-center relative">
                  <svg
                    viewBox="0 0 320 404"
                    className="w-full max-w-[300px] h-auto"
                    aria-hidden="true"
                  >
                    {CONFLUENCE_NODES.map((node) => (
                      <path
                        key={node.label}
                        d={`M 0 ${node.y} C 95 ${node.y}, 92 202, 160 202`}
                        fill="none"
                        stroke="rgba(212, 175, 55, 0.58)"
                        strokeWidth="1.6"
                        className="ah-flow-line"
                      />
                    ))}
                    <path
                      d="M 160 202 L 320 202"
                      fill="none"
                      stroke="rgba(242, 201, 76, 0.85)"
                      strokeWidth="2.2"
                      className="ah-flow-line"
                    />
                    <circle
                      cx="160"
                      cy="202"
                      r="56"
                      fill="#0B0B0B"
                      stroke="#D4AF37"
                      strokeWidth="1.8"
                    />
                    <circle
                      cx="160"
                      cy="202"
                      r="44"
                      fill="#12100A"
                      stroke="rgba(242, 201, 76, 0.45)"
                      strokeWidth="1"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                    <Cpu className="h-6 w-6 text-[#F2C94C] mb-1" />
                    <span className="font-display font-bold text-xs tracking-wider text-[#FFFFFF]">
                      AH FUSION
                    </span>
                    <span className="font-mono text-[9.5px] text-[#D4AF37] tracking-widest">
                      ENGINE
                    </span>
                  </div>
                </div>

                {/* Output panel */}
                <div className="lg:col-span-4 rounded-xl border border-[#D4AF37]/40 bg-[#0D0C08] p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Bot className="h-5 w-5 text-[#F2C94C]" />
                    <h4 className="font-display font-semibold text-base text-[#FFFFFF]">
                      Verified Output Decisions
                    </h4>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
                    <div className="rounded-md border border-[#16C784]/45 bg-[#16C784]/12 py-2 text-[#16C784] font-semibold">
                      BUY
                    </div>
                    <div className="rounded-md border border-[#EA3943]/45 bg-[#EA3943]/12 py-2 text-[#EA3943] font-semibold">
                      SELL
                    </div>
                    <div className="rounded-md border border-[#D4AF37]/50 bg-[#D4AF37]/12 py-2 text-[#F2C94C] font-semibold">
                      WAIT
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-[#C2C2C2]">
                    Surfaces entry context, stop-loss invalidation, take-profit targets,
                    risk-to-reward framing, and higher-timeframe alignment warnings.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#1F1C14] flex items-start gap-2.5 text-xs leading-relaxed text-[#9C947C]">
                <ShieldAlert className="h-4 w-4 text-[#D4AF37] mt-0.5 shrink-0" />
                <p>
                  All AI-assisted analysis depends on available verified market feeds and
                  closed candle data. It is provided strictly for analytical and
                  educational guidance and never guarantees trading outcomes.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
