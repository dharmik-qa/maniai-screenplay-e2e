import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const article = (page: Page): Locator => page.getByRole('main').getByRole('article');
const contents = (page: Page): Locator =>
  article(page).getByRole('navigation', { name: 'On this page' });

/** Shared layout of the Terms of service and Privacy policy pages. */
export class LegalPage {
  public static readonly title = Target.the('document title').locatedBy((page) =>
    article(page).getByRole('heading', { level: 1 }),
  );

  public static readonly tableOfContentsLinks = Target.the('table of contents entries').locatedBy(
    (page) => contents(page).getByRole('link'),
  );

  public static readonly sectionHeadings = Target.the('document sections').locatedBy((page) =>
    article(page).getByRole('heading', { level: 2 }),
  );

  public static readonly lastUpdated = Target.the('last updated date').locatedBy((page) =>
    article(page).getByRole('paragraph').filter({ hasText: 'Last updated' }).getByRole('time'),
  );

  public static section(id: string): Target {
    return Target.the(`section "#${id}"`).locatedBy((page) =>
      article(page).locator(`[id="${id}"]`),
    );
  }
}
