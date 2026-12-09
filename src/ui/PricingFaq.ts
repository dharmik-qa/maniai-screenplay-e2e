import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

/** The accordion of questions near the end of the pricing page. */
export class PricingFaq {
  public static readonly questions = Target.the('pricing questions').locatedBy((page) =>
    main(page).getByRole('heading', { level: 3 }).getByRole('button'),
  );

  public static question(text: string): Target {
    return Target.the(`question "${text}"`).locatedBy((page) =>
      main(page).getByRole('button', { name: text, exact: true }),
    );
  }

  public static answerTo(text: string): Target {
    return Target.the(`answer to "${text}"`).locatedBy((page) =>
      main(page).getByRole('region', { name: text, exact: true }),
    );
  }
}
