import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { CookieBanner } from '@ui/CookieBanner';

export class DeclineOptionalCookies extends Task {
  public readonly description = 'declines optional cookies on the banner';

  private constructor() {
    super();
  }

  public static onTheBanner(): DeclineOptionalCookies {
    return new DeclineOptionalCookies();
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Wait.until(Visibility.of(CookieBanner.region), equals(true)),
      Click.on(CookieBanner.rejectButton),
      Wait.until(Visibility.of(CookieBanner.region), equals(false)),
    );
  }
}
