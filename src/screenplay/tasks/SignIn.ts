import { APP_PATHS } from '@config/site';
import { Authenticate } from '@screenplay/abilities';
import { equals, not, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Fill, Wait } from '@screenplay/interactions';
import { CurrentUrl } from '@screenplay/questions';
import { LoginPage } from '@ui/LoginPage';

import { OpenTheLoginPage } from './OpenTheLoginPage';

/**
 * Signs a registered member in through the public sign-in form.
 *
 * The form asks for an email address only and then continues with a confirmation step that
 * cannot be observed without really signing in, so that step is not automated here: run the
 * setup project headed and complete it by hand within the confirmation window.
 */
export class SignIn extends Task {
  private static readonly CONFIRMATION_WINDOW_MS = 180_000;

  public readonly description = 'signs in with the stored credentials';

  private constructor() {
    super();
  }

  public static withStoredCredentials(): SignIn {
    return new SignIn();
  }

  public async performAs(actor: Actor): Promise<void> {
    const { email } = Authenticate.as(actor);

    await actor.attemptsTo(
      OpenTheLoginPage.directly(),
      Fill.in(LoginPage.emailField).withConcealed(email),
      Click.on(LoginPage.submitButton),
      Wait.until(CurrentUrl.path(), not(equals<string>(APP_PATHS.signIn))).forUpTo(
        SignIn.CONFIRMATION_WINDOW_MS,
      ),
    );
  }
}
