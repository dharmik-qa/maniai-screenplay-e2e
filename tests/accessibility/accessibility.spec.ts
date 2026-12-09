import { expect, test } from '@fixtures/test';
import { Press } from '@screenplay/interactions';
import { AccessibilityViolations, Attribute, LinkTargets, Text } from '@screenplay/questions';
import { OpenTheHomePage, OpenTheLoginPage, ViewThePricing } from '@screenplay/tasks';
import { AnyPage } from '@ui/index';

const KEY_PAGES = [
  { name: 'home page', open: OpenTheHomePage.asAVisitor() },
  { name: 'pricing page', open: ViewThePricing.directly() },
  { name: 'sign-in page', open: OpenTheLoginPage.directly() },
] as const;

test.describe('Accessibility', { tag: '@a11y' }, () => {
  for (const { name, open } of KEY_PAGES) {
    test(
      `the ${name} has no critical accessibility violations`,
      { tag: ['@regression'] },
      async ({ actor }) => {
        await actor.attemptsTo(open);

        const violations = await actor.asks(AccessibilityViolations.onThePage());

        // Lower-impact findings do not fail the scenario; they are listed here and the
        // full axe result is attached to the report.
        const lesser = violations.filter((violation) => violation.impact !== 'critical');
        test.info().annotations.push({
          type: 'accessibility findings below critical',
          description:
            lesser.map((v) => `${v.rule} (${v.impact ?? 'unrated'}, ${v.elements})`).join('; ') ||
            'none',
        });

        expect(AccessibilityViolations.withImpact(violations, 'critical')).toEqual([]);
      },
    );
  }

  test(
    'keyboard users can skip straight to the main content',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(OpenTheHomePage.asAVisitor(), Press.the('Tab'));

      expect(await actor.asks(Text.of(AnyPage.focusedElement))).toMatch(/^skip to .*content$/i);

      const [destination = ''] = await actor.asks(LinkTargets.of(AnyPage.focusedElement));
      const fragment = new URL(destination).hash.slice(1);
      expect(fragment).not.toBe('');
      expect(await actor.asks(Attribute.named('id').of(AnyPage.mainLandmarks))).toBe(fragment);
    },
  );
});
