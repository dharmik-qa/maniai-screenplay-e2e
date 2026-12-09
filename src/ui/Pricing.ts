import type { Locator, Page } from '@playwright/test';

import type { PlanName } from '@config/site';

import { Target } from './Target';

export type BillingPeriod = 'Monthly' | 'Yearly';

const main = (page: Page): Locator => page.getByRole('main');
const billing = (page: Page): Locator => main(page).getByRole('radiogroup', { name: 'Billing' });
const plan = (page: Page, name: PlanName): Locator =>
  main(page).getByRole('article', { name, exact: true });
const comparison = (page: Page): Locator =>
  main(page).getByRole('table', { name: 'Compare plans' });

export class Pricing {
  public static readonly headline = Target.the('pricing headline').locatedBy((page) =>
    main(page).getByRole('heading', { level: 1 }),
  );

  public static billingOption(period: BillingPeriod): Target {
    return Target.the(`${period} billing option`).locatedBy((page) =>
      billing(page).getByRole('radio', { name: period }),
    );
  }

  public static planCard(name: PlanName): Target {
    return Target.the(`${name} plan card`).locatedBy((page) => plan(page, name));
  }

  /** The price as announced to assistive technology; the animated digits are decorative. */
  public static priceOf(name: PlanName): Target {
    return Target.the(`price of the ${name} plan`).locatedBy((page) =>
      plan(page, name).locator('[data-odo-text]'),
    );
  }

  public static signUpLinkOf(name: PlanName): Target {
    return Target.the(`sign-up link of the ${name} plan`).locatedBy((page) =>
      plan(page, name).getByRole('link', { name: /^(Start free|Choose )/ }),
    );
  }

  public static readonly comparisonColumns = Target.the('comparison table columns').locatedBy(
    (page) => comparison(page).getByRole('row').first().getByRole('columnheader'),
  );

  public static readonly comparisonFeatures = Target.the('comparison table features').locatedBy(
    (page) => comparison(page).getByRole('rowheader'),
  );
}
