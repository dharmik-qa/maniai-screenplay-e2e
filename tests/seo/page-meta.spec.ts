import { onTheSite } from '@config/env';
import { expect, test } from '@fixtures/test';
import { Navigate } from '@screenplay/interactions';
import { HttpStatus, LinkTargets, PageMeta, TextResource, Visibility } from '@screenplay/questions';
import { ViewThePricing } from '@screenplay/tasks';
import { AnyPage, NotFoundPage } from '@ui/index';

const PAGES = [
  { name: 'home page', path: '/' },
  { name: 'pricing page', path: ViewThePricing.PATH },
  { name: 'blog index', path: '/blog' },
] as const;

const pathOf = (address: string | null): string | undefined =>
  address === null ? undefined : new URL(address).pathname;

test.describe('Search and sharing metadata', () => {
  for (const { name, path } of PAGES) {
    test(
      `the ${name} describes itself to search engines and social networks`,
      { tag: ['@regression'] },
      async ({ actor }) => {
        await actor.attemptsTo(Navigate.to(path));
        const meta = await actor.asks(PageMeta.ofThePage());

        expect(meta.language).toBe('en');
        expect(meta.title).toContain('Mani');
        expect(meta.description?.length ?? 0).toBeGreaterThanOrEqual(50);
        expect(meta.robots ?? '').not.toContain('noindex');

        // Compared by path so the check also holds when BASE_URL points at another host.
        expect(meta.canonical).toMatch(/^https:\/\//);
        expect(pathOf(meta.canonical)).toBe(path);

        expect(meta.openGraph.title).toBe(meta.title);
        expect(meta.openGraph.description).toBe(meta.description);
        expect(meta.openGraph.url).toBe(meta.canonical);
        expect(meta.openGraph.image).toMatch(/^https:\/\/.+\.(jpe?g|png|webp)$/);
        expect(meta.twitterCard).toBe('summary_large_image');
      },
    );
  }

  test(
    'robots.txt welcomes crawlers and its sitemap lists the key pages',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const robots = await actor.asks(TextResource.at(onTheSite('/robots.txt')));
      expect(robots).toMatch(/^User-agent: \*\s+Allow: \/$/m);

      const sitemapIndexUrl = /^Sitemap:\s*(\S+)$/m.exec(robots)?.[1] ?? '';
      expect(sitemapIndexUrl).toMatch(/^https:\/\/.+\.xml$/);

      const sitemapIndex = await actor.asks(TextResource.at(sitemapIndexUrl));
      const sitemapUrl = /<loc>([^<]+)<\/loc>/.exec(sitemapIndex)?.[1] ?? '';
      expect(sitemapUrl).toMatch(/^https:\/\/.+\.xml$/);

      const sitemap = await actor.asks(TextResource.at(sitemapUrl));
      const listedPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        ([, address = '']) => new URL(address).pathname,
      );
      expect(listedPaths).toEqual(expect.arrayContaining(['/', '/pricing', '/terms', '/privacy']));
    },
  );

  test(
    'an unknown address answers 404 and suggests a way back',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(Navigate.to('/this-page-does-not-exist-e2e'));

      expect(await actor.asks(HttpStatus.ofTheLastNavigation())).toBe(404);
      expect(await actor.asks(Visibility.of(AnyPage.mainHeading))).toBe(true);
      expect(await actor.asks(LinkTargets.of(NotFoundPage.suggestedLinks))).toContain(
        onTheSite('/'),
      );
    },
  );
});
