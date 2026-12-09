import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');

/** The app's public sign-in page. It asks for an email address only; there is no password field. */
export class LoginPage {
  public static readonly heading = Target.the('Sign in heading').locatedBy((page) =>
    main(page).getByRole('heading', { level: 1, name: 'Sign in' }),
  );

  public static readonly emailField = Target.the('email field on the sign-in form').locatedBy(
    (page) => main(page).getByRole('textbox', { name: 'Email' }),
  );

  public static readonly submitButton = Target.the('Sign in button').locatedBy((page) =>
    main(page).getByRole('button', { name: 'Sign in', exact: true }),
  );

  public static readonly googleButton = Target.the('Sign in with Google button').locatedBy((page) =>
    main(page).getByRole('button', { name: 'Sign in with Google' }),
  );

  public static readonly appleButton = Target.the('Sign in with Apple button').locatedBy((page) =>
    main(page).getByRole('button', { name: 'Sign in with Apple' }),
  );

  public static readonly signUpLink = Target.the('Sign up link on the sign-in page').locatedBy(
    (page) => main(page).getByRole('link', { name: 'Sign up' }),
  );
}
