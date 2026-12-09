import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

export class HomePage {
  public static readonly sectionHeadings = Target.the('section headings').locatedBy((page) =>
    main(page).getByRole('heading', { level: 2 }),
  );

  /** Every link in the page body that starts the free trial or picks a plan. */
  public static readonly signUpLinks = Target.the('sign-up calls to action').locatedBy((page) =>
    main(page).getByRole('link', { name: /^(Start free|Get my free videos|Choose \w+)$/ }),
  );
}
