import { test as base, expect } from '@playwright/test';
import type { BrowserContext } from '@playwright/test';

import { env } from '@config/env';
import { BLOCKED_THIRD_PARTY_DOMAINS, CONSENT_COOKIES, CONSENT_DECLINED } from '@config/site';
import { Authenticate, BrowseTheWeb } from '@screenplay/abilities';
import { Actor } from '@screenplay/core';

export type CookieConsent = 'declined' | 'undecided';

export interface ScreenplayOptions {
  /**
   * How the visitor has answered the cookie banner before the scenario starts.
   * `declined` (the default) keeps the banner out of the way; `undecided` shows it.
   */
  cookieConsent: CookieConsent;
  /**
   * When on, any request to the site or the app that is not a plain read is stopped and
   * fails the scenario. Signed-in projects switch it off, because the app talks to its
   * backend with POST requests even while only reading.
   */
  readOnlyGuard: boolean;
}

export interface ScreenplayFixtures {
  /** Maya, a visiting marketer who is not signed in. */
  actor: Actor;
  /** Priya, a registered member. Only usable when E2E_EMAIL and E2E_PASSWORD are set. */
  member: Actor;
}

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const FIRST_PARTY_HOSTS = new Set([new URL(env.baseUrl).hostname, new URL(env.appUrl).hostname]);

const isBlockedThirdParty = (url: URL): boolean =>
  BLOCKED_THIRD_PARTY_DOMAINS.some(
    (domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`),
  );

async function declineCookiesInAdvance(context: BrowserContext): Promise<void> {
  await context.addCookies(
    Object.values(CONSENT_COOKIES).map((name) => ({
      name,
      value: CONSENT_DECLINED,
      url: env.baseUrl,
    })),
  );
}

export const test = base.extend<ScreenplayOptions & ScreenplayFixtures>({
  cookieConsent: ['declined', { option: true }],
  readOnlyGuard: [true, { option: true }],

  context: async ({ context, cookieConsent, readOnlyGuard }, use) => {
    const stoppedWrites: string[] = [];

    if (cookieConsent === 'declined') {
      await declineCookiesInAdvance(context);
    }
    if (env.blockThirdParties) {
      await context.route(isBlockedThirdParty, (route) => route.abort());
    }
    if (readOnlyGuard) {
      await context.route(
        (url) => FIRST_PARTY_HOSTS.has(url.hostname),
        async (route) => {
          const request = route.request();
          if (READ_METHODS.has(request.method())) {
            await route.fallback();
            return;
          }
          stoppedWrites.push(`${request.method()} ${request.url()}`);
          await route.abort('blockedbyclient');
        },
      );
    }

    await use(context);

    expect(stoppedWrites, 'requests stopped by the read-only guard').toEqual([]);
  },

  actor: async ({ page }, use) => {
    await use(Actor.named('Maya').whoIs('a visiting marketer').whoCan(BrowseTheWeb.using(page)));
  },

  member: async ({ page }, use) => {
    if (env.credentials === undefined) {
      throw new Error('The member fixture needs E2E_EMAIL and E2E_PASSWORD to be set.');
    }
    await use(
      Actor.named('Priya')
        .whoIs('a registered member')
        .whoCan(BrowseTheWeb.using(page), Authenticate.with(env.credentials)),
    );
  },
});

export { expect };
