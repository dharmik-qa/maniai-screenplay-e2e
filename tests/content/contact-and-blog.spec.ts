import { onTheSite } from '@config/env';
import { expect, test } from '@fixtures/test';
import { equals } from '@screenplay/core';
import { Navigate, Wait } from '@screenplay/interactions';
import { Attribute, LinkTargets, Visibility } from '@screenplay/questions';
import { AnyPage, BlogIndex, ContactPage } from '@ui/index';

test.describe('Contact and blog', () => {
  test(
    'the contact page points to the demo booking calendar',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(
        Navigate.to('/contact'),
        Wait.until(Visibility.of(AnyPage.mainHeading), equals(true)),
      );

      // The calendar is a third-party tool that takes real bookings: the suite stops at the link.
      const [calendar = ''] = await actor.asks(LinkTargets.of(ContactPage.bookingLink));
      expect(calendar).toMatch(/^https:\/\//);
      expect(await actor.asks(Attribute.named('target').of(ContactPage.bookingLink))).toBe(
        '_blank',
      );
      expect(await actor.asks(Attribute.named('rel').of(ContactPage.bookingLink))).toContain(
        'noopener',
      );
    },
  );

  test(
    'the blog index lists posts and the categories to browse them by',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(
        Navigate.to('/blog'),
        Wait.until(Visibility.of(AnyPage.mainHeading), equals(true)),
      );

      const posts = await actor.asks(LinkTargets.of(BlogIndex.postLinks));
      expect(posts.length).toBeGreaterThanOrEqual(1);
      for (const post of posts) {
        expect(post).toContain(onTheSite('/blog/'));
      }

      const categories = await actor.asks(LinkTargets.of(BlogIndex.categoryLinks));
      expect(categories.length).toBeGreaterThanOrEqual(2);
      expect(categories).toContain(onTheSite('/blog'));
    },
  );
});
