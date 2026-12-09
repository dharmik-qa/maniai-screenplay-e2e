import { onTheApp } from '@config/env';
import { APP_PATHS } from '@config/site';
import { equals, Task } from '@screenplay/core';
import type { Activity, Actor } from '@screenplay/core';
import { Click, Navigate, Wait } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { Header } from '@ui/Header';
import { LoginPage } from '@ui/LoginPage';

export class OpenTheLoginPage extends Task {
  private constructor(
    public readonly description: string,
    private readonly arrival: Activity,
  ) {
    super();
  }

  public static directly(): OpenTheLoginPage {
    return new OpenTheLoginPage('opens the sign-in page', Navigate.to(onTheApp(APP_PATHS.signIn)));
  }

  /** For an actor already on the site, on a screen wide enough to show the header links. */
  public static fromTheHeader(): OpenTheLoginPage {
    return new OpenTheLoginPage(
      'follows the Log in link in the header',
      Click.on(Header.logInLink),
    );
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      this.arrival,
      Wait.until(Visibility.of(LoginPage.heading), equals(true)),
    );
  }
}
