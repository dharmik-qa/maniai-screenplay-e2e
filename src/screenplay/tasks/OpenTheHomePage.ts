import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Navigate, Wait } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { Hero } from '@ui/Hero';

export class OpenTheHomePage extends Task {
  public readonly description = 'opens the Mani home page';

  private constructor() {
    super();
  }

  public static asAVisitor(): OpenTheHomePage {
    return new OpenTheHomePage();
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Navigate.to('/'),
      Wait.until(Visibility.of(Hero.headline), equals(true)),
    );
  }
}
