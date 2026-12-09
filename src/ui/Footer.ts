import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const footer = (page: Page): Locator => page.getByRole('contentinfo');
const footerNavigation = (page: Page): Locator =>
  footer(page).getByRole('navigation', { name: 'Footer' });

export class Footer {
  public static readonly navigationLinks = Target.the('links in the footer navigation').locatedBy(
    (page) => footerNavigation(page).getByRole('link'),
  );

  /** The short labels above each column of links, e.g. "Features". */
  public static readonly columnHeadings = Target.the('footer column headings').locatedBy((page) =>
    footerNavigation(page).getByRole('paragraph'),
  );

  public static readonly allLinks = Target.the('links in the footer').locatedBy((page) =>
    footer(page).getByRole('link'),
  );

  public static readonly termsLink = Target.the('Terms of service link in the footer').locatedBy(
    (page) => footer(page).getByRole('link', { name: 'Terms of service' }),
  );

  public static readonly privacyLink = Target.the('Privacy policy link in the footer').locatedBy(
    (page) => footer(page).getByRole('link', { name: 'Privacy policy' }),
  );

  public static readonly cookieSettingsButton = Target.the(
    'Cookie settings button in the footer',
  ).locatedBy((page) => footer(page).getByRole('button', { name: 'Cookie settings' }));
}
