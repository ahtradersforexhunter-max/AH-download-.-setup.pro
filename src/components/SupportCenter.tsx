import {
  ExternalLink,
  Globe,
  Headphones,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Users,
} from 'lucide-react';
import {
  sanitizeHref,
  type ContactIconName,
  type SupportContact,
} from '../types/siteConfig';
import {Reveal} from './Reveal';

const ICON_MAP: Record<ContactIconName, typeof MessageCircle> = {
  MessageCircle,
  Headphones,
  Mail,
  Users,
  Globe,
  Phone,
  Send,
  ExternalLink,
};

export function SupportCenter({contacts}: {contacts: SupportContact[]}) {
  const gridCols =
    contacts.length >= 5
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
      : contacts.length === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="support"
      className="relative w-full py-20 lg:py-24 border-t border-[#D4AF37]/25 bg-[#050505]"
    >
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#F2C94C] mb-3">
              Help & Support
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#FFFFFF] tracking-tight text-balance">
              Direct Official Support Channels
            </h2>
          </div>
        </Reveal>

        <div className={`grid ${gridCols} gap-5`}>
          {contacts.map((contact, idx) => {
            const Icon = ICON_MAP[contact.iconName] ?? MessageCircle;
            const safeUrl = sanitizeHref(contact.href);
            const isExternal = safeUrl.startsWith('http');
            return (
              <Reveal key={contact.id} delayMs={idx * 50}>
                <a
                  href={safeUrl}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="group h-full flex flex-col rounded-xl border border-[#D4AF37]/30 bg-[#0B0B0B] p-6 transition-[border-color,transform,box-shadow] duration-200 hover:border-[#F2C94C]/80 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(212,175,55,0.3)]"
                >
                  <div className="h-12 w-12 rounded-lg border border-[#D4AF37]/50 bg-[#141109] flex items-center justify-center text-[#F2C94C] mb-5 transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-semibold text-base text-[#FFFFFF] mb-1.5">
                    {contact.title}
                  </h3>
                  <div className="font-mono text-sm text-[#F2C94C] break-all mb-2.5">
                    {contact.detail}
                  </div>
                  <p className="text-sm text-[#A6A6A6] leading-relaxed flex-1">
                    {contact.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#201C12] flex items-center justify-between text-xs font-semibold text-[#D4AF37] group-hover:text-[#F2C94C]">
                    <span>{contact.actionLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
