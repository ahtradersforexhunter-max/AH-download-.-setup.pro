import {useEffect, useState} from 'react';
import {
  ArrowDown,
  ExternalLink,
  Laptop,
  Menu,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import {AHLogo} from './components/AHLogo';
import {AdminConfigModal} from './components/AdminConfigModal';
import {FeaturesShowcase} from './components/FeaturesShowcase';
import {FinalDownloadSection} from './components/FinalDownloadSection';
import {GoldCursor} from './components/GoldCursor';
import {GoldParticles} from './components/GoldParticles';
import {LiveChartEngine} from './components/LiveChartEngine';
import {MarketTicker} from './components/MarketTicker';
import {SupportCenter} from './components/SupportCenter';
import {TradingTechnologySection} from './components/TradingTechnologySection';
import {
  CHART_SYMBOLS,
  type MarketSymbol,
  type TickerSymbol,
} from './data/platformData';
import {
  DEFAULT_SITE_CONFIG,
  sanitizeHref,
  type SiteConfig,
} from './types/siteConfig';

const NAV_LINKS = [
  {label: 'Home', href: '#home'},
  {label: 'Features', href: '#features'},
  {label: 'Trading Technology', href: '#technology'},
  {label: 'AI Intelligence', href: '#ai-intelligence'},
  {label: 'Support', href: '#support'},
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedChartSymbol, setSelectedChartSymbol] = useState<MarketSymbol | null>(
    null,
  );
  const [scrolled, setScrolled] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load saved live configuration from backend
  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SiteConfig | null) => {
        if (active && data && typeof data.desktopAppUrl === 'string') {
          setSiteConfig(data);
        }
      })
      .catch(() => {
        // fallback cleanly to defaults when offline/unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTickerSelect = (sym: TickerSymbol) => {
    if ((CHART_SYMBOLS as string[]).includes(sym)) {
      setSelectedChartSymbol(sym as MarketSymbol);
      const target = document.getElementById('home');
      if (target) {
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    }
  };

  const desktopHref = sanitizeHref(siteConfig.desktopAppUrl);
  const mobileHref = sanitizeHref(siteConfig.mobileAppUrl);
  const footerSupportContact =
    siteConfig.contacts.find((c) => c.href.includes('wa.me/923281078938')) ??
    siteConfig.contacts.find((c) => c.href.includes('wa.me')) ??
    null;
  const footerEmailContact =
    siteConfig.contacts.find((c) => c.href.startsWith('mailto:')) ?? null;

  return (
    <div className="min-h-screen w-full bg-[#050505] text-[#F5F5F5] flex flex-col">
      <GoldCursor />

      {/* Fixed Premium Full-Width Navigation */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 border-b ${
          scrolled
            ? 'ah-glass border-[#D4AF37]/35'
            : 'bg-[#050505]/85 backdrop-blur-md border-[#D4AF37]/15'
        }`}
      >
        <div className="w-full h-16 px-5 sm:px-8 lg:px-14 xl:px-20 flex items-center justify-between gap-6">
          {/* Left: Official AH TRADING logo + tiny discreet dot trigger */}
          <div className="whitespace-nowrap shrink-0 flex items-center gap-1.5">
            <a
              href="#home"
              className="whitespace-nowrap shrink-0 flex items-center"
              aria-label="AH TRADING – Institutional Trading Desk"
            >
              <AHLogo
                className="w-8 h-8"
                showWordmark
                subtitle="INSTITUTIONAL TRADING DESK"
              />
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              tabIndex={-1}
              aria-label="Options"
              className="p-1.5 -ml-0.5 flex items-center justify-center rounded-full focus-visible:outline-[#D4AF37]"
            >
              <span className="h-[5px] w-[5px] rounded-full bg-[#D4AF37]/25 hover:bg-[#F2C94C]/80 transition-colors duration-200" />
            </button>
          </div>

          {/* Center: Clean single-line navigation links */}
          <nav
            className="hidden xl:flex items-center gap-7 text-sm font-medium text-[#BDBDBD]"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#F2C94C] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D4AF37]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Compact tablet nav fallback */}
          <nav
            className="hidden lg:flex xl:hidden items-center gap-5 text-xs font-medium text-[#BDBDBD]"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#F2C94C] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Direct Desktop & Mobile Application buttons */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={desktopHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#F2C94C] text-[#050505] font-display font-bold text-xs px-3.5 py-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Laptop className="h-3.5 w-3.5" />
              Open Desktop App
            </a>
            <a
              href={mobileHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/60 bg-[#0D0B07] hover:bg-[#D4AF37]/20 text-[#F2C94C] font-display font-semibold text-xs px-3.5 py-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Open Mobile App
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden h-10 w-10 rounded-lg border border-[#D4AF37]/40 bg-[#0B0B0B] flex items-center justify-center text-[#F2C94C]"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#D4AF37]/25 bg-[#050505] px-5 py-4 space-y-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#E0E0E0] hover:bg-[#141109] hover:text-[#F2C94C]"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-[#221D12] flex flex-col gap-2">
              <a
                href={desktopHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ah-btn-gold inline-flex items-center justify-center gap-2 rounded-lg text-[#050505] font-display font-bold text-sm px-4 py-2.5"
              >
                <Laptop className="h-4 w-4" />
                Open Desktop App
              </a>
              <a
                href={mobileHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/60 text-[#F2C94C] font-display font-semibold text-sm px-4 py-2.5"
              >
                <Smartphone className="h-4 w-4" />
                Open Mobile App
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 w-full pt-16">
        {/* FULL-SCREEN HERO WITH LIVE TRADING CHART */}
        <section
          id="home"
          className="relative w-full min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden ah-bg-grid bg-[#050505]"
        >
          <GoldParticles count={40} />
          {/* Ambient metallic gold lighting */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[1100px] h-[420px] rounded-full bg-[#D4AF37]/[0.11] blur-[140px]"
            aria-hidden="true"
          />

          <div className="relative flex-1 flex flex-col justify-center w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-10 lg:py-12 space-y-10">
            {/* Hero top split: Text block on left + Attached official AH TRADING visual directly next to it */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-12 items-center">
              <div className="xl:col-span-5 space-y-5">
                <div className="inline-flex items-center gap-3">
                  <AHLogo className="w-11 h-11" />
                  <div className="leading-tight">
                    <div className="font-display font-extrabold text-xl tracking-[0.12em] text-[#FFFFFF]">
                      AH <span className="ah-gold-text">TRADING</span>
                    </div>
                    <div className="text-[11px] font-semibold tracking-[0.26em] text-[#D4AF37]">
                      INSTITUTIONAL TRADING DESK
                    </div>
                  </div>
                </div>

                <h1 className="font-display font-extrabold text-[clamp(2.25rem,4.1vw,3.9rem)] leading-[1.06] tracking-tight text-[#FFFFFF] text-balance">
                  Trade Smarter.
                  <br />
                  Analyze Deeper.
                  <br />
                  <span className="ah-gold-text">Manage Risk Better.</span>
                </h1>

                <p className="text-base leading-relaxed text-[#BFBFBF] max-w-2xl">
                  An advanced multi-asset trading ecosystem combining live market
                  intelligence, institutional liquidity analysis, AI-powered trading
                  assistance, professional charting and advanced risk management.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={desktopHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ah-btn-gold inline-flex items-center justify-center gap-2 rounded-lg text-[#050505] font-display font-bold text-sm px-6 py-3.5 transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <Laptop className="h-4 w-4" />
                    Open Desktop Application
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={mobileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/70 bg-[#0C0A06] hover:bg-[#D4AF37]/15 text-[#F2C94C] font-display font-semibold text-sm px-6 py-3.5 transition-colors whitespace-nowrap"
                  >
                    <Smartphone className="h-4 w-4" />
                    Open Mobile Application
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="#features"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-3.5 text-sm font-semibold text-[#D4AF37] hover:text-[#F2C94C] transition-colors whitespace-nowrap"
                  >
                    Explore Features
                    <ArrowDown className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Official AH TRADING visual placed directly beside the hero copy */}
              <div className="xl:col-span-7">
                <div className="ah-gold-frame rounded-2xl border border-[#D4AF37]/45 bg-[#080808] p-1.5 shadow-[0_32px_90px_-22px_rgba(212,175,55,0.28)]">
                  <div className="rounded-xl overflow-hidden bg-[#050505]">
                    <img
                      src="/assets/aistudio/image_888130e4.png"
                      alt="AH TRADING Institutional Trading Desk shown on Desktop and Mobile"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto block object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Interactive Live Trading Chart directly below */}
            <div id="live-chart" className="w-full scroll-mt-24">
              <LiveChartEngine externalSymbol={selectedChartSymbol} />
            </div>
          </div>

          {/* Edge-to-Edge Live Market Ticker Anchored at bottom of Hero */}
          <div className="relative w-full">
            <MarketTicker onSelectSymbol={handleTickerSelect} />
          </div>
        </section>

        {/* 13 UNIQUE FULL-WIDTH FEATURE SHOWCASE BANDS */}
        <FeaturesShowcase />

        {/* TRADING TECHNOLOGY & AI INTELLIGENCE */}
        <TradingTechnologySection />

        {/* CLEAN DYNAMIC SUPPORT SYSTEM */}
        <SupportCenter contacts={siteConfig.contacts} />

        {/* FINAL BOTTOM DOWNLOAD & APPLICATION LAUNCH SECTION */}
        <FinalDownloadSection
          desktopAppUrl={siteConfig.desktopAppUrl}
          mobileAppUrl={siteConfig.mobileAppUrl}
        />
      </main>

      {/* Black & Gold Footer */}
      <footer className="w-full border-t border-[#D4AF37]/35 bg-[#050505]">
        <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-[#201C12]">
            <div className="lg:col-span-5 space-y-4">
              <AHLogo
                className="w-10 h-10"
                showWordmark
                subtitle="INSTITUTIONAL TRADING DESK"
              />
              <p className="text-sm text-[#BFBFBF] max-w-md">
                Trade Smarter. Stay Connected. Grow with Confidence.
              </p>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-display font-semibold text-xs uppercase tracking-[0.18em] text-[#D4AF37] mb-4">
                Navigate
              </h3>
              <ul className="space-y-2.5 text-sm text-[#BDBDBD]">
                <li>
                  <a href="#home" className="hover:text-[#F2C94C] transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#F2C94C] transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#support" className="hover:text-[#F2C94C] transition-colors">
                    Support
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-display font-semibold text-xs uppercase tracking-[0.18em] text-[#D4AF37] mb-4">
                Applications
              </h3>
              <ul className="space-y-2.5 text-sm text-[#BDBDBD]">
                <li>
                  <a
                    href={desktopHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F2C94C] transition-colors inline-flex items-center gap-1.5"
                  >
                    Open Desktop App
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href={mobileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F2C94C] transition-colors inline-flex items-center gap-1.5"
                  >
                    Open Mobile App
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-display font-semibold text-xs uppercase tracking-[0.18em] text-[#D4AF37] mb-4">
                Direct Contact
              </h3>
              <ul className="space-y-2.5 text-sm text-[#BDBDBD]">
                {footerSupportContact && (
                  <li>
                    <a
                      href={sanitizeHref(footerSupportContact.href)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F2C94C] transition-colors"
                    >
                      WhatsApp Support ({footerSupportContact.detail})
                    </a>
                  </li>
                )}
                {footerEmailContact && (
                  <li>
                    <a
                      href={sanitizeHref(footerEmailContact.href)}
                      className="hover:text-[#F2C94C] transition-colors break-all"
                    >
                      {footerEmailContact.detail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs text-[#8A8577]">
            <div className="flex items-start gap-2.5 max-w-3xl">
              <ShieldCheck className="h-4 w-4 text-[#D4AF37] mt-0.5 shrink-0" />
              <p>
                Trading financial markets carries substantial risk of loss. AI analysis,
                confluence signals, and demonstration charts are educational tools and do
                not guarantee profits.
              </p>
            </div>
            <span className="whitespace-nowrap">
              © {new Date().getFullYear()} AH TRADING. All rights reserved.
            </span>
          </div>
        </div>
      </footer>

      {/* Discreet Passcode-Protected Admin Modal */}
      <AdminConfigModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        config={siteConfig}
        onConfigSaved={setSiteConfig}
      />
    </div>
  );
}
