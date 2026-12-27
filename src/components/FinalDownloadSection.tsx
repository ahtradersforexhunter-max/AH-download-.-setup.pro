import {useEffect, useState} from 'react';
import {Download, ExternalLink, Laptop, Smartphone} from 'lucide-react';
import {VISUALS} from '../data/platformData';
import {sanitizeHref} from '../types/siteConfig';
import {GoldParticles} from './GoldParticles';
import {Reveal} from './Reveal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'}>;
}

interface FinalDownloadSectionProps {
  desktopAppUrl: string;
  mobileAppUrl: string;
}

export function FinalDownloadSection({
  desktopAppUrl,
  mobileAppUrl,
}: FinalDownloadSectionProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') setInstalled(true);
    setInstallPrompt(null);
  };

  return (
    <section
      id="download"
      className="relative w-full py-24 lg:py-32 border-t border-[#D4AF37]/35 bg-[#080808] overflow-hidden"
    >
      <GoldParticles count={24} />
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-[#D4AF37]/[0.09] blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#F2C94C] mb-3">
              Application Access & Downloads
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#FFFFFF] tracking-tight text-balance">
              Get Started with{' '}
              <span className="ah-gold-text">AH TRADING</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#C2C2C2]">
              Your Trading Platform. Your Market Intelligence. Your Trading Journey.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
          {/* Desktop Application Card */}
          <Reveal delayMs={60}>
            <div className="ah-gold-frame h-full flex flex-col rounded-2xl border border-[#D4AF37]/45 bg-[#050505] overflow-hidden shadow-[0_32px_90px_-28px_rgba(212,175,55,0.22)]">
              <div className="aspect-[16/9] bg-[#050505] border-b border-[#221D12] overflow-hidden">
                <img
                  src={VISUALS.desktopDevice}
                  alt="AH TRADING Desktop Application workstation preview"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-7 sm:p-9 flex flex-col flex-1">
                <div className="flex items-center gap-2.5 text-[#F2C94C] text-xs font-semibold uppercase tracking-[0.18em] mb-2">
                  <Laptop className="h-4 w-4" />
                  Desktop Application
                </div>
                <h3 className="font-display font-bold text-2xl text-[#FFFFFF]">
                  Full Institutional Desktop Desk
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A8A8A8] flex-1">
                  Launch the complete web-based desktop terminal directly in Chrome, Edge,
                  Safari, or Firefox on Windows, macOS, or Linux.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row gap-3">
                  <a
                    href={sanitizeHref(desktopAppUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ah-btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-lg text-[#050505] font-display font-bold text-sm px-6 py-3.5 transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <Laptop className="h-4 w-4" />
                    Open Desktop Application
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  {installPrompt && !installed ? (
                    <button
                      type="button"
                      onClick={() => void handleInstall()}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/70 bg-[#141109] hover:bg-[#D4AF37] text-[#F2C94C] hover:text-[#050505] font-display font-semibold text-sm px-5 py-3.5 transition-colors whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" />
                      Download Desktop App
                    </button>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2A261B] bg-[#0E0E0E] text-[#7A7568] font-display font-medium text-xs px-5 py-3.5 whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" />
                      {installed ? 'Installed via Browser' : 'Installer Unavailable'}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-[11px] text-[#7A7568]">
                  Direct web access is live now. No standalone EXE installer has been
                  published.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Mobile Application Card */}
          <Reveal delayMs={140}>
            <div className="ah-gold-frame h-full flex flex-col rounded-2xl border border-[#D4AF37]/45 bg-[#050505] overflow-hidden shadow-[0_32px_90px_-28px_rgba(212,175,55,0.22)]">
              <div className="aspect-[16/9] bg-[#050505] border-b border-[#221D12] overflow-hidden">
                <img
                  src={VISUALS.mobileDevice}
                  alt="AH TRADING Mobile Application device preview"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="p-7 sm:p-9 flex flex-col flex-1">
                <div className="flex items-center gap-2.5 text-[#F2C94C] text-xs font-semibold uppercase tracking-[0.18em] mb-2">
                  <Smartphone className="h-4 w-4" />
                  Mobile Application
                </div>
                <h3 className="font-display font-bold text-2xl text-[#FFFFFF]">
                  Touch-Optimized Mobile Trading Desk
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A8A8A8] flex-1">
                  Open the mobile-ready AH TRADING application directly on iOS or Android
                  browsers for fast market access anywhere.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row gap-3">
                  <a
                    href={sanitizeHref(mobileAppUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ah-btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-lg text-[#050505] font-display font-bold text-sm px-6 py-3.5 transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <Smartphone className="h-4 w-4" />
                    Open Mobile Application
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <span
                    aria-disabled="true"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2A261B] bg-[#0E0E0E] text-[#7A7568] font-display font-medium text-xs px-5 py-3.5 whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" />
                    APK Unavailable
                  </span>
                </div>
                <p className="mt-3 text-[11px] text-[#7A7568]">
                  Direct mobile web access is live now. No verified Android APK package is
                  currently published.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
