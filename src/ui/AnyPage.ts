import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

/** Landmarks and elements every page of the site shares. */
export class AnyPage {
  public static readonly headerLandmarks = Target.the('header landmarks').locatedBy((page) =>
    page.getByRole('banner'),
  );

  public static readonly mainLandmarks = Target.the('main landmarks').locatedBy(main);

  public static readonly footerLandmarks = Target.the('footer landmarks').locatedBy((page) =>
    page.getByRole('contentinfo'),
  );

  public static readonly topLevelHeadings = Target.the('top-level headings').locatedBy((page) =>
    page.getByRole('heading', { level: 1 }),
  );

  public static readonly mainHeading = Target.the('main heading').locatedBy((page) =>
    main(page).getByRole('heading', { level: 1 }),
  );

  public static readonly focusedElement = Target.the('focused element').locatedBy((page) =>
    page.locator(':focus'),
  );
}
