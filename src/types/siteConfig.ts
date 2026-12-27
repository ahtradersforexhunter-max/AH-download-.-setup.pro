export type ContactIconName =
  | 'MessageCircle'
  | 'Headphones'
  | 'Mail'
  | 'Users'
  | 'Globe'
  | 'Phone'
  | 'Send'
  | 'ExternalLink';

export const ALLOWED_CONTACT_ICONS: ContactIconName[] = [
  'MessageCircle',
  'Headphones',
  'Mail',
  'Users',
  'Globe',
  'Phone',
  'Send',
  'ExternalLink',
];

export interface SupportContact {
  id: string;
  title: string;
  detail: string;
  description: string;
  actionLabel: string;
  href: string;
  iconName: ContactIconName;
}

export interface SiteConfig {
  desktopAppUrl: string;
  mobileAppUrl: string;
  contacts: SupportContact[];
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  desktopAppUrl: 'https://ahtradingpro-production.up.railway.app/?tab=assistant',
  mobileAppUrl: 'https://endearing-freedom-production-f66ffe65.up.railway.app/',
  contacts: [
    {
      id: 'owner-whatsapp',
      title: 'Owner – Direct WhatsApp',
      detail: '+93 354 127737',
      description: 'Direct escalation, VIP access, and desk inquiries.',
      actionLabel: 'Chat on WhatsApp',
      href: 'https://wa.me/93354127737',
      iconName: 'MessageCircle',
    },
    {
      id: 'support-team',
      title: 'Customer Help & Support Team',
      detail: '+92 328 1078938',
      description: 'Platform guidance, UID checks, and technical help.',
      actionLabel: 'Contact Support',
      href: 'https://wa.me/923281078938',
      iconName: 'Headphones',
    },
    {
      id: 'official-email',
      title: 'Official Email Support',
      detail: 'ahtradingsupport@gmail.com',
      description: 'Send screenshots, bug reports, or account inquiries.',
      actionLabel: 'Send Email',
      href: 'mailto:ahtradingsupport@gmail.com',
      iconName: 'Mail',
    },
    {
      id: 'whatsapp-community',
      title: 'WhatsApp Community',
      detail: 'Official Traders Group',
      description: 'Announcements, live discussions, and desk updates.',
      actionLabel: 'Join Community',
      href: 'https://chat.whatsapp.com/E02T47nbeV2A77LdhotrhC',
      iconName: 'Users',
    },
    {
      id: 'owner-website',
      title: 'Visit Owner Website',
      detail: 'ahtraders-delta.vercel.app',
      description: 'Official owner website and platform updates.',
      actionLabel: 'Visit Website',
      href: 'https://ahtraders-delta.vercel.app/',
      iconName: 'Globe',
    },
  ],
};

export function isSafeUrl(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

export function sanitizeHref(raw: string): string {
  return isSafeUrl(raw) ? raw.trim() : '#';
}
