import { onTheApp } from '@config/env';
import { APP_PATHS, PAID_PLAN_NAMES, PLAN_NAMES } from '@config/site';
import { expect, test } from '@fixtures/test';
import { equals, not } from '@screenplay/core';
import { Wait } from '@screenplay/interactions';
import { Attribute, Count, LinkTargets, Text, Visibility } from '@screenplay/questions';
import { RevealTheAnswer, SwitchBilling, ViewThePricing } from '@screenplay/tasks';
import { Pricing, PricingFaq } from '@ui/index';

/** "$1,990" -> 1990 */
const asAmount = (price: string): number => Number(price.replace(/[^\d.]/g, ''));

test.describe('Pricing page', () => {
  test.beforeEach(async ({ actor }) => {
    await actor.attemptsTo(ViewThePricing.directly());
  });

  test(
    'lists every plan with a price and a way to sign up',
    { tag: ['@smoke', '@mobile'] },
    async ({ actor }) => {
      const amounts: number[] = [];

      for (const plan of PLAN_NAMES) {
        expect(await actor.asks(Visibility.of(Pricing.planCard(plan)))).toBe(true);

        const price = await actor.asks(Text.of(Pricing.priceOf(plan)));
        expect(price).toMatch(/^\$\d[\d,.]*$/);
        amounts.push(asAmount(price));

        expect(await actor.asks(LinkTargets.of(Pricing.signUpLinkOf(plan)))).toEqual([
          onTheApp(APP_PATHS.signUp),
        ]);
      }

      // The trial is free and each paid plan costs more than the one before it.
      expect(amounts[0]).toBe(0);
      expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
      expect(new Set(amounts).size).toBe(PLAN_NAMES.length);
    },
  );

  test(
    'yearly billing lowers the monthly price of every paid plan',
    { tag: ['@regression', '@mobile'] },
    async ({ actor }) => {
      expect(
        await actor.asks(Attribute.named('aria-checked').of(Pricing.billingOption('Monthly'))),
      ).toBe('true');

      const monthly = new Map<string, string>();
      for (const plan of PAID_PLAN_NAMES) {
        monthly.set(plan, await actor.asks(Text.of(Pricing.priceOf(plan))));
      }

      await actor.attemptsTo(SwitchBilling.to('Yearly'));

      for (const plan of PAID_PLAN_NAMES) {
        const before = monthly.get(plan) ?? '';
        await actor.attemptsTo(Wait.until(Text.of(Pricing.priceOf(plan)), not(equals(before))));

        const perMonthWhenYearly = asAmount(await actor.asks(Text.of(Pricing.priceOf(plan))));
        expect(perMonthWhenYearly).toBeGreaterThan(0);
        expect(perMonthWhenYearly).toBeLessThan(asAmount(before));
      }

      expect(
        await actor.asks(Attribute.named('aria-checked').of(Pricing.billingOption('Monthly'))),
      ).toBe('false');
      expect(asAmount(await actor.asks(Text.of(Pricing.priceOf('Free trial'))))).toBe(0);
    },
  );

  test(
    'the comparison table has a column for every plan',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const [, ...planColumns] = await actor.asks(Text.ofAll(Pricing.comparisonColumns));

      expect(planColumns).toHaveLength(PLAN_NAMES.length);
      for (const [index, plan] of PLAN_NAMES.entries()) {
        expect(planColumns[index]).toContain(plan);
      }
      expect(await actor.asks(Count.of(Pricing.comparisonFeatures))).toBeGreaterThanOrEqual(5);
    },
  );

  test(
    'a pricing question opens to show its answer',
    { tag: ['@regression'] },
    async ({ actor }) => {
      const questions = await actor.asks(Text.ofAll(PricingFaq.questions));
      expect(questions.length).toBeGreaterThanOrEqual(3);

      // The first question starts open; the last one starts closed.
      const question = questions.at(-1) ?? '';
      expect(
        await actor.asks(Attribute.named('aria-expanded').of(PricingFaq.question(question))),
      ).toBe('false');

      await actor.attemptsTo(
        RevealTheAnswer.to(question),
        Wait.until(Visibility.of(PricingFaq.answerTo(question)), equals(true)),
      );

      expect(await actor.asks(Text.of(PricingFaq.answerTo(question)))).not.toBe('');
    },
  );
});
