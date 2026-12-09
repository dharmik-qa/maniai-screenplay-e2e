import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

export class NotFoundPage {
  public static readonly suggestedLinks = Target.the('suggested links').locatedBy((page) =>
    main(page).getByRole('list').getByRole('link'),
  );
}
