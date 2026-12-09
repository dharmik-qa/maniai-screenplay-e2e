/**
 * Facts about the public site that several specs and fixtures rely on.
 * Each one was observed on the live pages; the consent specs re-check the cookie names.
 */

/** Cookies the site writes once a visitor answers the cookie banner. */
export const CONSENT_COOKIES = {
  analytics: 'mani_cookie_consent',
  advertising: 'mani_ad_consent',
} as const;

/** Value both consent cookies carry after the visitor chooses "Reject". */
export const CONSENT_DECLINED = 'rejected';

/**
 * Third-party hosts the suite never needs to reach: analytics, ad pixels, affiliate tracking
 * and the embedded demo-booking calendar. Requests to them are dropped so that test traffic
 * does not show up in the product's statistics or in the booking tool.
 */
export const BLOCKED_THIRD_PARTY_DOMAINS = [
  'googletagmanager.com',
  'google-analytics.com',
  'doubleclick.net',
  'facebook.net',
  'facebook.com',
  'posthog.com',
  'affonso.io',
  'neetocal.com',
] as const;

export const PLAN_NAMES = ['Free trial', 'Solo', 'Growth', 'Agency'] as const;
export type PlanName = (typeof PLAN_NAMES)[number];

export const PAID_PLAN_NAMES = ['Solo', 'Growth', 'Agency'] as const satisfies readonly PlanName[];

/** Paths of the app's public account pages, relative to APP_URL. */
export const APP_PATHS = {
  signIn: '/signin',
  signUp: '/signup',
  studio: '/studio',
} as const;
