import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { CookieBanner } from '@ui/CookieBanner';
import { Footer } from '@ui/Footer';

export class ReopenCookieSettings extends Task {
  public readonly description = 'reopens the cookie settings from the footer';

  private constructor() {
    super();
  }

  public static fromTheFooter(): ReopenCookieSettings {
    return new ReopenCookieSettings();
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(Footer.cookieSettingsButton),
      Wait.until(Visibility.of(CookieBanner.region), equals(true)),
    );
  }
}
