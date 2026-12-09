import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const FILTER_BAR_LABEL = 'Filter examples';

const main = (page: Page): Locator => page.getByRole('main');
const gallery = (page: Page): Locator =>
  main(page)
    .getByRole('region')
    .filter({ has: page.getByRole('toolbar', { name: FILTER_BAR_LABEL }) });

/** The filterable gallery of example ads on the home page. */
export class ExampleGallery {
  public static readonly tiles = Target.the('example tiles').locatedBy((page) =>
    gallery(page).getByRole('list').getByRole('listitem'),
  );

  public static filter(name: string): Target {
    return Target.the(`"${name}" example filter`).locatedBy((page) =>
      gallery(page)
        .getByRole('toolbar', { name: FILTER_BAR_LABEL })
        .getByRole('button', { name, exact: true }),
    );
  }
}
