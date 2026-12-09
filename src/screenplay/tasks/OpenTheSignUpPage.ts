import { onTheApp } from '@config/env';
import { APP_PATHS } from '@config/site';
import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Navigate, Wait } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { SignUpPage } from '@ui/SignUpPage';

export class OpenTheSignUpPage extends Task {
  public readonly description = 'opens the sign-up page';

  private constructor() {
    super();
  }

  public static directly(): OpenTheSignUpPage {
    return new OpenTheSignUpPage();
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Navigate.to(onTheApp(APP_PATHS.signUp)),
      Wait.until(Visibility.of(SignUpPage.heading), equals(true)),
    );
  }
}
