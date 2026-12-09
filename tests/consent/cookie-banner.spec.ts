import { onTheSite } from '@config/env';
import { CONSENT_COOKIES, CONSENT_DECLINED } from '@config/site';
import { expect, test } from '@fixtures/test';
import { equals } from '@screenplay/core';
import { Reload, Wait } from '@screenplay/interactions';
import { LinkTargets, StoredCookie, Visibility } from '@screenplay/questions';
import {
  DeclineOptionalCookies,
  OpenTheHomePage,
  OpenTheLegalPage,
  ReopenCookieSettings,
} from '@screenplay/tasks';
import { CookieBanner, Hero, LegalPage } from '@ui/index';

test.describe('Cookie consent', () => {
  test.describe('for a first-time visitor', () => {
    test.use({ cookieConsent: 'undecided' });

    test.beforeEach(async ({ actor }) => {
      await actor.attemptsTo(
        OpenTheHomePage.asAVisitor(),
        Wait.until(Visibility.of(CookieBanner.region), equals(true)),
      );
    });

    test(
      'the banner offers the choices before any consent is stored',
      { tag: ['@smoke', '@mobile'] },
      async ({ actor }) => {
        expect(await actor.asks(Visibility.of(CookieBanner.rejectButton))).toBe(true);
        expect(await actor.asks(Visibility.of(CookieBanner.acceptButton))).toBe(true);
        expect(await actor.asks(Visibility.of(CookieBanner.analyticsOnlyButton))).toBe(true);

        expect(await actor.asks(StoredCookie.named(CONSENT_COOKIES.analytics))).toBeUndefined();
        expect(await actor.asks(StoredCookie.named(CONSENT_COOKIES.advertising))).toBeUndefined();
      },
    );

    test(
      'declining closes the banner and the choice survives a reload',
      { tag: ['@regression'] },
      async ({ actor }) => {
        await actor.attemptsTo(DeclineOptionalCookies.onTheBanner());

        expect(await actor.asks(StoredCookie.named(CONSENT_COOKIES.analytics))).toBe(
          CONSENT_DECLINED,
        );
        expect(await actor.asks(StoredCookie.named(CONSENT_COOKIES.advertising))).toBe(
          CONSENT_DECLINED,
        );

        await actor.attemptsTo(
          Reload.thePage(),
          Wait.until(Visibility.of(Hero.headline), equals(true)),
        );

        expect(await actor.asks(Visibility.of(CookieBanner.region))).toBe(false);
        expect(await actor.asks(StoredCookie.named(CONSENT_COOKIES.analytics))).toBe(
          CONSENT_DECLINED,
        );
      },
    );
  });

  test.describe('for a visitor who already declined', () => {
    test('the footer brings the choices back', { tag: ['@regression'] }, async ({ actor }) => {
      await actor.attemptsTo(OpenTheHomePage.asAVisitor());
      expect(await actor.asks(Visibility.of(CookieBanner.region))).toBe(false);

      await actor.attemptsTo(ReopenCookieSettings.fromTheFooter());

      expect(await actor.asks(Visibility.of(CookieBanner.rejectButton))).toBe(true);
    });

    test(
      'the banner explains cookies in a section of the privacy policy that exists',
      { tag: ['@regression'] },
      async ({ actor }) => {
        await actor.attemptsTo(
          OpenTheLegalPage.privacyPolicy(),
          ReopenCookieSettings.fromTheFooter(),
        );

        const [explanation = ''] = await actor.asks(LinkTargets.of(CookieBanner.policyLink));
        const { hash, href } = new URL(explanation);

        expect(href.replace(hash, '')).toBe(onTheSite(OpenTheLegalPage.PRIVACY_PATH));
        expect(hash).not.toBe('');
        expect(await actor.asks(Visibility.of(LegalPage.section(hash.slice(1))))).toBe(true);
      },
    );
  });
});
