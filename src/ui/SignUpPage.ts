import type { Locator, Page } from '@playwright/test';

import { Target } from './Target';

const main = (page: Page): Locator => page.getByRole('main');
const legalNotice = (page: Page): Locator => page.getByRole('contentinfo');

/** The app's public sign-up page. */
export class SignUpPage {
  public static readonly heading = Target.the('Create your account heading').locatedBy((page) =>
    main(page).getByRole('heading', { level: 1, name: 'Create your account' }),
  );

  public static readonly emailField = Target.the('email field on the sign-up form').locatedBy(
    (page) => main(page).getByRole('textbox', { name: 'Email' }),
  );

  public static readonly continueButton = Target.the('Continue button').locatedBy((page) =>
    main(page).getByRole('button', { name: 'Continue', exact: true }),
  );

  public static readonly googleButton = Target.the('Continue with Google button').locatedBy(
    (page) => main(page).getByRole('button', { name: 'Continue with Google' }),
  );

  public static readonly appleButton = Target.the('Continue with Apple button').locatedBy((page) =>
    main(page).getByRole('button', { name: 'Continue with Apple' }),
  );

  public static readonly marketingOptOut = Target.the('marketing email opt-out').locatedBy((page) =>
    main(page).getByRole('checkbox', { name: 'No thanks' }),
  );

  public static readonly signInLink = Target.the('Sign in link on the sign-up page').locatedBy(
    (page) => main(page).getByRole('link', { name: 'Sign in' }),
  );

  public static readonly termsLink = Target.the('Terms link under the sign-up form').locatedBy(
    (page) => legalNotice(page).getByRole('link', { name: 'Terms' }),
  );

  public static readonly privacyLink = Target.the(
    'Privacy Policy link under the sign-up form',
  ).locatedBy((page) => legalNotice(page).getByRole('link', { name: 'Privacy Policy' }));
}
