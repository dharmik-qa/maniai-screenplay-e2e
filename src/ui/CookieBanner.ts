import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

// The banner has no stable accessible name (it is labelled by its own paragraph),
// so it is found through the hook the site's consent script uses.
const banner = (page: Page): Locator => page.locator('[data-cookie-banner]');

export class CookieBanner {
  public static readonly region = Target.the('cookie banner').locatedBy(banner);

  public static readonly rejectButton = Target.the('Reject button on the cookie banner').locatedBy(
    (page) => banner(page).getByRole('button', { name: 'Reject', exact: true }),
  );

  public static readonly acceptButton = Target.the('Accept button on the cookie banner').locatedBy(
    (page) => banner(page).getByRole('button', { name: 'Accept', exact: true }),
  );

  public static readonly analyticsOnlyButton = Target.the(
    'Accept analytics only button on the cookie banner',
  ).locatedBy((page) => banner(page).getByRole('button', { name: 'Accept analytics only' }));

  public static readonly policyLink = Target.the('cookie policy link on the banner').locatedBy(
    (page) => banner(page).getByRole('link'),
  );
}
