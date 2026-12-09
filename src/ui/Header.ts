import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

export type HeaderMenu = 'Features' | 'Use cases';

/** Ids of the menu panels, as referenced by each menu button's `aria-controls`. */
const MENU_PANEL_IDS: Record<HeaderMenu, string> = {
  Features: 'menu-features',
  'Use cases': 'menu-use-cases',
};

const banner = (page: Page): Locator => page.getByRole('banner');
const mainNavigation = (page: Page): Locator => page.getByRole('navigation', { name: 'Main' });
const menuPanel = (page: Page, menu: HeaderMenu): Locator =>
  page.locator(`#${MENU_PANEL_IDS[menu]}`);

/** The site header as shown on wide screens. */
export class Header {
  public static readonly allLinks = Target.the('links in the header').locatedBy((page) =>
    banner(page).getByRole('link'),
  );

  public static readonly homeLink = Target.the('Mani logo link').locatedBy((page) =>
    banner(page).getByRole('link', { name: 'Mani home' }),
  );

  public static readonly mainNavigation = Target.the('main navigation').locatedBy(mainNavigation);

  public static readonly pricingLink = Target.the('Pricing link in the header').locatedBy((page) =>
    mainNavigation(page).getByRole('link', { name: 'Pricing', exact: true }),
  );

  public static readonly blogLink = Target.the('Blog link in the header').locatedBy((page) =>
    mainNavigation(page).getByRole('link', { name: 'Blog', exact: true }),
  );

  public static readonly logInLink = Target.the('Log in link in the header').locatedBy((page) =>
    banner(page).getByRole('link', { name: 'Log in', exact: true }),
  );

  // The collapsed mobile menu sits inside the header and repeats this link; the bar's comes first.
  public static readonly startFreeLink = Target.the('Start free button in the header').locatedBy(
    (page) => banner(page).getByRole('link', { name: 'Start free', exact: true }).first(),
  );

  public static menuButton(menu: HeaderMenu): Target {
    return Target.the(`${menu} menu button`).locatedBy((page) =>
      mainNavigation(page).getByRole('button', { name: menu, exact: true }),
    );
  }

  public static menuPanel(menu: HeaderMenu): Target {
    return Target.the(`${menu} menu panel`).locatedBy((page) => menuPanel(page, menu));
  }

  /** Links to pages of this site inside a menu panel (the promo tile points at the app). */
  public static menuPageLinks(menu: HeaderMenu): Target {
    return Target.the(`page links in the ${menu} menu`).locatedBy((page) =>
      menuPanel(page, menu).getByRole('list').getByRole('link'),
    );
  }

  public static menuLink(menu: HeaderMenu, name: string): Target {
    return Target.the(`"${name}" link in the ${menu} menu`).locatedBy((page) =>
      menuPanel(page, menu).getByRole('link', { name }),
    );
  }
}
