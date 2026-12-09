import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const WEBSITE_FIELD_LABEL = 'Your website address';

const main = (page: Page): Locator => page.getByRole('main');
const starterForm = (page: Page): Locator =>
  main(page)
    .locator('form')
    .filter({ has: page.getByRole('textbox', { name: WEBSITE_FIELD_LABEL }) });

/** The opening section of the home page. */
export class Hero {
  public static readonly headline = Target.the('hero headline').locatedBy((page) =>
    main(page).getByRole('heading', { level: 1 }),
  );

  /** Hands the visitor's website address over to sign-up. This suite never submits it. */
  public static readonly starterForm = Target.the('website starter form').locatedBy(starterForm);

  public static readonly websiteField = Target.the('website address field').locatedBy((page) =>
    starterForm(page).getByRole('textbox', { name: WEBSITE_FIELD_LABEL }),
  );

  public static readonly starterButton = Target.the('starter form button').locatedBy((page) =>
    starterForm(page).getByRole('button'),
  );
}
