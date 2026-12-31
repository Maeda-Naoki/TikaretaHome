export interface NavItem {
  labelKey: string;
  href: string;
  external?: boolean;
}

export const mainNav: NavItem[] = [
  {
    labelKey: 'nav.features',
    href: '/features',
  },
  {
    labelKey: 'nav.pricing',
    href: '/pricing',
  },
  {
    labelKey: 'nav.faq',
    href: '/faq',
  },
  {
    labelKey: 'nav.roadmap',
    href: '/roadmap',
  },
];

export const appUrl = 'https://tikareta.luckyretriever.app';
type Campaign =
  | 'hero_record'
  | 'walk_quiz'
  | 'walking_types'
  | 'header'
  | 'footer'
  | 'pricing'
  | 'pricing_summary'
  | 'features'
  | 'type_diagnosis'
  | 'final_cta';

function campaignUrl(path: '/welcome' | '/auth/login', campaign: Campaign | 'login') {
  const url = new URL(path, appUrl);
  url.search = new URLSearchParams({
    utm_source: 'tikaretahome',
    utm_medium: 'referral',
    utm_campaign: campaign,
  }).toString();
  return url.href;
}

export function campaignWelcomeUrl(campaign: Campaign) {
  return campaignUrl('/welcome', campaign);
}

export const loginUrl = campaignUrl('/auth/login', 'login');

export const legalUrls = {
  privacy: `${appUrl}/privacy`,
  terms: `${appUrl}/legal/terms`,
} as const;

export const APP_COMING_SOON = false;
