import { onTheApp, onTheSite } from '@config/env';
import { APP_PATHS } from '@config/site';
import { expect, test } from '@fixtures/test';
import { equals } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Attribute, CurrentUrl, LinkTargets, Visibility } from '@screenplay/questions';
import {
  ExpandTheMobileMenuGroup,
  OpenTheHomePage,
  ToggleTheMobileMenu,
  ViewThePricing,
} from '@screenplay/tasks';
import { Header, MobileMenu, Pricing } from '@ui/index';

// A closed panel is marked inert, which takes it out of reach of touch and assistive technology.
const panelInertAttribute = Attribute.named('inert').of(MobileMenu.panel);

test.describe('Navigation on a phone', { tag: '@mobile-only' }, () => {
  test.beforeEach(async ({ actor }) => {
    await actor.attemptsTo(OpenTheHomePage.asAVisitor());
  });

  test(
    'the header collapses into a menu button and keeps the sign-up button',
    { tag: ['@smoke'] },
    async ({ actor }) => {
      expect(await actor.asks(Visibility.of(MobileMenu.toggle))).toBe(true);
      expect(await actor.asks(Attribute.named('aria-expanded').of(MobileMenu.toggle))).toBe(
        'false',
      );
      expect(await actor.asks(panelInertAttribute)).not.toBeNull();

      expect(await actor.asks(Visibility.of(Header.mainNavigation))).toBe(false);
      expect(await actor.asks(Visibility.of(Header.startFreeLink))).toBe(true);
    },
  );

  test(
    'the menu opens with the main destinations and account links, then closes',
    { tag: ['@smoke'] },
    async ({ actor }) => {
      await actor.attemptsTo(ToggleTheMobileMenu.open());

      expect(await actor.asks(panelInertAttribute)).toBeNull();
      expect(await actor.asks(LinkTargets.of(MobileMenu.link('Pricing')))).toEqual([
        onTheSite(ViewThePricing.PATH),
      ]);
      expect(await actor.asks(LinkTargets.of(MobileMenu.link('Blog')))).toEqual([
        onTheSite('/blog'),
      ]);
      expect(await actor.asks(LinkTargets.of(MobileMenu.logInLink))).toEqual([
        onTheApp(APP_PATHS.signIn),
      ]);
      expect(await actor.asks(LinkTargets.of(MobileMenu.startFreeLink))).toEqual([
        onTheApp(APP_PATHS.signUp),
      ]);

      await actor.attemptsTo(ToggleTheMobileMenu.closed());

      expect(await actor.asks(panelInertAttribute)).not.toBeNull();
    },
  );

  test('the Features group expands to its pages', { tag: ['@regression'] }, async ({ actor }) => {
    await actor.attemptsTo(ToggleTheMobileMenu.open(), ExpandTheMobileMenuGroup.called('Features'));

    const pages = await actor.asks(LinkTargets.of(MobileMenu.groupLinks('Features')));
    expect(pages.length).toBeGreaterThanOrEqual(2);
    for (const page of pages) {
      expect(page).toContain(onTheSite('/features/'));
    }
  });

  test(
    'choosing Pricing in the menu opens the pricing page',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(
        ToggleTheMobileMenu.open(),
        Click.on(MobileMenu.link('Pricing')),
        Wait.until(CurrentUrl.ofThePage(), equals(onTheSite(ViewThePricing.PATH))),
        Wait.until(Visibility.of(Pricing.headline), equals(true)),
      );

      expect(await actor.asks(Attribute.named('aria-expanded').of(MobileMenu.toggle))).toBe(
        'false',
      );
    },
  );
});
