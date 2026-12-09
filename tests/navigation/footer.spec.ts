import { onTheSite } from '@config/env';
import { expect, test } from '@fixtures/test';
import { Count, HttpStatus, LinkTargets, Text, Visibility } from '@screenplay/questions';
import { OpenTheHomePage, OpenTheLegalPage } from '@screenplay/tasks';
import { Footer, Header } from '@ui/index';

/** Drops fragments and duplicates, and keeps web addresses only. */
function distinctPages(links: readonly string[]): string[] {
  const pages = links
    .filter((link) => /^https?:\/\//.test(link))
    .map((link) => link.replace(/#.*$/, ''));
  return [...new Set(pages)];
}

test.describe('Footer', () => {
  test.beforeEach(async ({ actor }) => {
    await actor.attemptsTo(OpenTheHomePage.asAVisitor());
  });

  test(
    'groups its links in columns and carries the legal links',
    { tag: ['@smoke', '@mobile'] },
    async ({ actor }) => {
      expect(await actor.asks(Text.ofAll(Footer.columnHeadings))).toEqual([
        'Features',
        'Use cases',
        'Compare',
        'Company',
      ]);
      expect(await actor.asks(Count.of(Footer.navigationLinks))).toBeGreaterThanOrEqual(10);

      expect(await actor.asks(LinkTargets.of(Footer.termsLink))).toEqual([
        onTheSite(OpenTheLegalPage.TERMS_PATH),
      ]);
      expect(await actor.asks(LinkTargets.of(Footer.privacyLink))).toEqual([
        onTheSite(OpenTheLegalPage.PRIVACY_PATH),
      ]);
      expect(await actor.asks(Visibility.of(Footer.cookieSettingsButton))).toBe(true);
    },
  );

  test(
    'every header and footer link answers without an error',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const pages = distinctPages([
        ...(await actor.asks(LinkTargets.of(Header.allLinks))),
        ...(await actor.asks(LinkTargets.of(Footer.allLinks))),
      ]);
      expect(pages.length).toBeGreaterThanOrEqual(15);

      const checks = await actor.asks(HttpStatus.ofEach(pages));
      await test.info().attach('link-check.json', {
        body: JSON.stringify(checks, null, 2),
        contentType: 'application/json',
      });

      expect(checks.filter((check) => check.status < 200 || check.status >= 400)).toEqual([]);
    },
  );
});
