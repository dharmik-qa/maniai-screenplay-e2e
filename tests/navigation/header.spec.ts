import { onTheApp, onTheSite } from '@config/env';
import { APP_PATHS } from '@config/site';
import { expect, test } from '@fixtures/test';
import { equals } from '@screenplay/core';
import { Click, Press, Wait } from '@screenplay/interactions';
import { Attribute, CurrentUrl, LinkTargets, Visibility } from '@screenplay/questions';
import { OpenTheHeaderMenu, OpenTheHomePage, ViewThePricing } from '@screenplay/tasks';
import { AnyPage, Header, Pricing } from '@ui/index';
import type { HeaderMenu } from '@ui/index';

const MENUS: readonly { menu: HeaderMenu; section: string }[] = [
  { menu: 'Features', section: '/features/' },
  { menu: 'Use cases', section: '/for/' },
];

test.describe('Header navigation on a wide screen', () => {
  test.beforeEach(async ({ actor }) => {
    await actor.attemptsTo(OpenTheHomePage.asAVisitor());
  });

  test(
    'offers the main destinations and the account links',
    { tag: ['@smoke'] },
    async ({ actor }) => {
      expect(await actor.asks(LinkTargets.of(Header.homeLink))).toEqual([onTheSite('/')]);
      expect(await actor.asks(LinkTargets.of(Header.pricingLink))).toEqual([onTheSite('/pricing')]);
      expect(await actor.asks(LinkTargets.of(Header.blogLink))).toEqual([onTheSite('/blog')]);
      expect(await actor.asks(LinkTargets.of(Header.logInLink))).toEqual([
        onTheApp(APP_PATHS.signIn),
      ]);
      expect(await actor.asks(LinkTargets.of(Header.startFreeLink))).toEqual([
        onTheApp(APP_PATHS.signUp),
      ]);

      for (const { menu } of MENUS) {
        expect(await actor.asks(Visibility.of(Header.menuButton(menu)))).toBe(true);
      }
    },
  );

  for (const { menu, section } of MENUS) {
    test(
      `the ${menu} menu opens on hover and lists its pages`,
      { tag: ['@regression'] },
      async ({ actor }) => {
        const expanded = Attribute.named('aria-expanded').of(Header.menuButton(menu));
        expect(await actor.asks(expanded)).toBe('false');

        await actor.attemptsTo(OpenTheHeaderMenu.called(menu));

        // A closed panel is marked inert; an open one is not.
        expect(await actor.asks(Attribute.named('inert').of(Header.menuPanel(menu)))).toBeNull();

        const pages = await actor.asks(LinkTargets.of(Header.menuPageLinks(menu)));
        expect(pages.length).toBeGreaterThanOrEqual(2);
        for (const page of pages) {
          expect(page).toContain(onTheSite(section));
        }
      },
    );
  }

  test(
    'the Features menu opens and closes from the keyboard',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const expanded = Attribute.named('aria-expanded').of(Header.menuButton('Features'));

      await actor.attemptsTo(
        OpenTheHeaderMenu.called('Features').withTheKeyboard(),
        Press.the('Escape'),
        Wait.until(expanded, equals('false')),
      );

      expect(
        await actor.asks(Attribute.named('inert').of(Header.menuPanel('Features'))),
      ).not.toBeNull();
    },
  );

  test(
    'a page picked from the Features menu opens',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const choice = Header.menuLink('Features', 'Brand DNA');
      const [destination = ''] = await actor.asks(LinkTargets.of(choice));
      expect(destination).toContain(onTheSite('/features/'));

      await actor.attemptsTo(
        OpenTheHeaderMenu.called('Features'),
        Click.on(choice),
        Wait.until(CurrentUrl.ofThePage(), equals(destination)),
      );

      expect(await actor.asks(Visibility.of(AnyPage.mainHeading))).toBe(true);
    },
  );

  test('the Pricing link opens the pricing page', { tag: ['@smoke'] }, async ({ actor }) => {
    await actor.attemptsTo(ViewThePricing.fromTheHeader());

    expect(await actor.asks(CurrentUrl.ofThePage())).toBe(onTheSite(ViewThePricing.PATH));
    expect(await actor.asks(Visibility.of(Pricing.headline))).toBe(true);
  });
});
