import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

export type MobileMenuGroup = 'Features' | 'Use cases';

/** Id of the menu panel, as referenced by the menu button's `aria-controls`. */
const panel = (page: Page): Locator => page.locator('#mobile-menu');

/** The collapsible navigation shown on narrow screens. */
export class MobileMenu {
  /** One button that reads "Open menu" or "Close menu" depending on the state. */
  public static readonly toggle = Target.the('mobile menu button').locatedBy((page) =>
    page.getByRole('banner').getByRole('button', { name: /^(Open|Close) menu$/ }),
  );

  public static readonly panel = Target.the('mobile menu panel').locatedBy(panel);

  public static readonly logInLink = Target.the('Log in link in the mobile menu').locatedBy(
    (page) => panel(page).getByRole('link', { name: 'Log in', exact: true }),
  );

  public static readonly startFreeLink = Target.the('Start free link in the mobile menu').locatedBy(
    (page) => panel(page).getByRole('link', { name: 'Start free', exact: true }),
  );

  public static link(name: string): Target {
    return Target.the(`"${name}" link in the mobile menu`).locatedBy((page) =>
      panel(page).getByRole('link', { name, exact: true }),
    );
  }

  public static groupToggle(group: MobileMenuGroup): Target {
    return Target.the(`${group} group in the mobile menu`).locatedBy((page) =>
      panel(page).getByRole('button', { name: group, exact: true }),
    );
  }

  public static groupLinks(group: MobileMenuGroup): Target {
    return Target.the(`links of the ${group} group in the mobile menu`).locatedBy((page) =>
      panel(page)
        .getByRole('listitem')
        .filter({ has: page.getByRole('button', { name: group, exact: true }) })
        .getByRole('link'),
    );
  }
}
