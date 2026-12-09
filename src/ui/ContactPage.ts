import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

export class ContactPage {
  /** Leads to the third-party calendar used for booking a demo. The suite never opens it. */
  public static readonly bookingLink = Target.the('booking calendar link').locatedBy((page) =>
    main(page).getByRole('link', { name: 'Open the booking calendar' }),
  );
}
