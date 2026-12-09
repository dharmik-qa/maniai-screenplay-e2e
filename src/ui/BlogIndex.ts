import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

export class BlogIndex {
  public static readonly categoryLinks = Target.the('blog category links').locatedBy((page) =>
    main(page).getByRole('navigation', { name: 'Categories' }).getByRole('link'),
  );

  public static readonly postLinks = Target.the('blog post title links').locatedBy((page) =>
    main(page).getByRole('heading', { level: 2 }).getByRole('link'),
  );
}
