import { env, onTheApp } from '@config/env';
import { APP_PATHS } from '@config/site';
import { expect, test } from '@fixtures/test';
import { isLessThan } from '@screenplay/core';
import { Wait, WaitForThePage } from '@screenplay/interactions';
import {
  Attribute,
  BrowsingProblems,
  Count,
  LinkTargets,
  SamePageAnchors,
  Text,
  Visibility,
} from '@screenplay/questions';
import { FilterTheExamples, OpenTheHomePage } from '@screenplay/tasks';
import { AnyPage, ExampleGallery, Header, Hero, HomePage } from '@ui/index';

test.describe('Home page', () => {
  test.beforeEach(async ({ actor }) => {
    await actor.attemptsTo(OpenTheHomePage.asAVisitor());
  });

  test(
    'leads with a single headline and the website-address starter',
    { tag: ['@smoke', '@mobile'] },
    async ({ actor }) => {
      expect(await actor.asks(Count.of(AnyPage.topLevelHeadings))).toBe(1);
      expect(await actor.asks(Text.of(Hero.headline))).not.toBe('');

      expect(await actor.asks(Visibility.of(Hero.websiteField))).toBe(true);
      expect(await actor.asks(Visibility.of(Hero.starterButton))).toBe(true);

      // The form hands the address to sign-up with a plain GET. It is inspected, never submitted.
      expect(await actor.asks(Attribute.named('action').of(Hero.starterForm))).toBe(
        onTheApp(APP_PATHS.signUp),
      );
      expect(await actor.asks(Attribute.named('method').of(Hero.starterForm))).toBe('get');
    },
  );

  test(
    'every sign-up call to action points at the sign-up page',
    { tag: ['@smoke'] },
    async ({ actor }) => {
      const signUpPage = onTheApp(APP_PATHS.signUp);

      const inThePage = await actor.asks(LinkTargets.of(HomePage.signUpLinks));
      expect(inThePage.length).toBeGreaterThanOrEqual(3);
      expect([...new Set(inThePage)]).toEqual([signUpPage]);

      expect(await actor.asks(LinkTargets.of(Header.startFreeLink))).toEqual([signUpPage]);
    },
  );

  test(
    'is laid out with one header, main area and footer around titled sections',
    { tag: ['@regression'] },
    async ({ actor }) => {
      expect(await actor.asks(Count.of(AnyPage.headerLandmarks))).toBe(1);
      expect(await actor.asks(Count.of(AnyPage.mainLandmarks))).toBe(1);
      expect(await actor.asks(Count.of(AnyPage.footerLandmarks))).toBe(1);

      const sections = await actor.asks(Text.ofAll(HomePage.sectionHeadings));
      expect(sections.length).toBeGreaterThanOrEqual(5);
      expect(sections).not.toContain('');
      expect(new Set(sections).size).toBe(sections.length);
    },
  );

  test(
    'links that jump within the page land on sections that exist',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const anchors = await actor.asks(SamePageAnchors.onThePage());

      expect(anchors.checked.length).toBeGreaterThan(0);
      expect(anchors.broken).toEqual([]);
    },
  );

  test(
    'filtering the example gallery leaves only the chosen kind',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const everyTile = await actor.asks(Count.of(ExampleGallery.tiles));

      await actor.attemptsTo(
        FilterTheExamples.by('Product shots'),
        Wait.until(Count.of(ExampleGallery.tiles), isLessThan(everyTile)),
      );

      const labels = await actor.asks(Text.ofAll(ExampleGallery.tiles));
      expect(labels.length).toBeGreaterThan(0);
      expect([...new Set(labels)]).toEqual(['Product shot']);
      expect(
        await actor.asks(Attribute.named('aria-pressed').of(ExampleGallery.filter('All'))),
      ).toBe('false');
    },
  );

  test(
    'loads without script errors or failed requests to the site',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(WaitForThePage.toFinishLoading());

      const problems = await actor.asks(BrowsingProblems.on(env.baseUrl));

      expect(problems.scriptErrors).toEqual([]);
      expect(problems.failedRequests).toEqual([]);
    },
  );
});
