import { expect, test } from '@fixtures/test';
import { Attribute, Count, SamePageAnchors, Text } from '@screenplay/questions';
import { OpenTheLegalPage } from '@screenplay/tasks';
import { LegalPage } from '@ui/index';

const DOCUMENTS = [
  { title: 'Terms of service', open: OpenTheLegalPage.terms() },
  { title: 'Privacy policy', open: OpenTheLegalPage.privacyPolicy() },
] as const;

test.describe('Legal pages', () => {
  for (const { title, open } of DOCUMENTS) {
    test(
      `the ${title} shows its date and a table of contents that matches its sections`,
      { tag: ['@smoke'] },
      async ({ actor }) => {
        await actor.attemptsTo(open);

        expect(await actor.asks(Text.of(LegalPage.title))).toBe(title);
        expect(await actor.asks(Attribute.named('datetime').of(LegalPage.lastUpdated))).toMatch(
          /^\d{4}-\d{2}-\d{2}$/,
        );

        const entries = await actor.asks(Count.of(LegalPage.tableOfContentsLinks));
        expect(entries).toBeGreaterThanOrEqual(5);
        expect(await actor.asks(Count.of(LegalPage.sectionHeadings))).toBe(entries);

        const anchors = await actor.asks(SamePageAnchors.onThePage());
        expect(anchors.checked.length).toBeGreaterThanOrEqual(entries);
        expect(anchors.broken).toEqual([]);
      },
    );
  }
});
