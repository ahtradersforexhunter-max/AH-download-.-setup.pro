import {
  BookOpen,
  Bot,
  BrainCircuit,
  CalendarClock,
  CandlestickChart,
  Check,
  Cpu,
  Crown,
  Flame,
  Globe,
  LayoutDashboard,
  ListOrdered,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {SHOWCASE_FEATURES} from '../data/platformData';
import {Reveal} from './Reveal';
import {RiskToolsShowcase} from './RiskToolsShowcase';

const ICON_MAP: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard,
  ListOrdered,
  CandlestickChart,
  Flame,
  BrainCircuit,
  Cpu,
  Bot,
  CalendarClock,
  Globe,
  Target,
  BookOpen,
  Crown,
  ShieldCheck,
};

function FeatureIcon({name, className}: {name: string; className?: string}) {
  const Icon = ICON_MAP[name] ?? LayoutDashboard;
  return <Icon className={className} />;
}

export function FeaturesShowcase() {
  return (
    <section
      id="features"
      className="relative w-full bg-[#050505] border-t border-[#D4AF37]/20"
    >
      {/* Section Header */}
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 pt-20 pb-12">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D4AF37]/20 pb-10">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#F2C94C] mb-3">
                Complete Platform Showcase
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-5xl text-[#FFFFFF] tracking-tight text-balance">
                Thirteen institutional modules.{' '}
                <span className="ah-gold-text">One unified desk.</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed text-[#B3B3B3] max-w-md">
              Every capability is showcased directly below with its own unique,
              full-resolution visual and complete workflow breakdown—nothing hidden
              behind clicks.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Individual full-width feature bands */}
      <div className="divide-y divide-[#1A1710]">
        {SHOWCASE_FEATURES.map((feature, index) => {
          const reverse = index % 2 === 1;
          const isAltBg = index % 2 === 1;
          return (
            <article
              key={feature.id}
              id={feature.id}
              className={`w-full py-16 lg:py-22 ${
                isAltBg ? 'bg-[#090909]' : 'bg-[#050505]'
              }`}
            >
              <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Large directly-visible image column */}
                  <Reveal
                    className={`lg:col-span-7 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    {feature.customVisual === 'risk-tools' ? (
                      <RiskToolsShowcase />
                    ) : (
                      <div className="group relative rounded-xl border border-[#D4AF37]/38 bg-[#0B0B0B] p-1.5 shadow-[0_28px_80px_-28px_rgba(212,175,55,0.22)] transition-[border-color] duration-300 hover:border-[#F2C94C]/75">
                        <div className="rounded-lg overflow-hidden bg-[#050505]">
                          <img
                            src={feature.image}
                            alt={feature.imageAlt}
                            loading={index < 2 ? 'eager' : 'lazy'}
                            referrerPolicy="no-referrer"
                            className="w-full h-auto block object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                          />
                        </div>
                      </div>
                    )}
                  </Reveal>

                  {/* Always-visible detailed explanation column */}
                  <Reveal
                    delayMs={90}
                    className={`lg:col-span-5 ${reverse ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 text-xs">
                        <span className="h-10 w-10 rounded-lg border border-[#D4AF37]/50 bg-[#12100A] flex items-center justify-center text-[#F2C94C] shrink-0">
                          <FeatureIcon name={feature.iconName} className="h-5 w-5" />
                        </span>
                        <div className="leading-tight">
                          <div className="font-mono text-xs text-[#F2C94C] tracking-[0.14em]">
                            {feature.number} · {feature.category.toUpperCase()}
                          </div>
                        </div>
                      </div>

                      <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#FFFFFF] tracking-tight text-balance">
                        {feature.title}
                      </h3>

                      <p className="text-[15px] leading-relaxed text-[#C4C4C4]">
                        {feature.description}
                      </p>

                      {/* Capabilities */}
                      <div className="pt-2">
                        <h4 className="font-display font-semibold text-xs uppercase tracking-[0.16em] text-[#D4AF37] mb-3">
                          Important Capabilities
                        </h4>
                        <ul className="space-y-2">
                          {feature.capabilities.map((cap) => (
                            <li
                              key={cap}
                              className="flex items-start gap-2.5 text-sm leading-snug text-[#E2E2E2]"
                            >
                              <Check className="h-4 w-4 text-[#16C784] mt-0.5 shrink-0" />
                              <span>{cap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Benefits */}
                      <div className="pt-3 border-t border-[#221E12]">
                        <h4 className="font-display font-semibold text-xs uppercase tracking-[0.16em] text-[#D4AF37] mb-2.5">
                          Benefits for Traders
                        </h4>
                        <ul className="space-y-1.5">
                          {feature.benefits.map((ben) => (
                            <li
                              key={ben}
                              className="flex items-start gap-2.5 text-sm leading-snug text-[#A8A8A8]"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F2C94C] shrink-0" />
                              <span>{ben}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {feature.note && (
                        <p className="text-xs leading-relaxed text-[#9C947C] pt-1">
                          {feature.note}
                        </p>
                      )}
                    </div>
                  </Reveal>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
