import { equals, Task } from '@screenplay/core';
import type { Activity, Actor } from '@screenplay/core';
import { Click, Navigate, Wait } from '@screenplay/interactions';
import { CurrentUrl, Visibility } from '@screenplay/questions';
import { Header } from '@ui/Header';
import { Pricing } from '@ui/Pricing';

export class ViewThePricing extends Task {
  public static readonly PATH = '/pricing';

  private constructor(
    public readonly description: string,
    private readonly arrival: readonly Activity[],
  ) {
    super();
  }

  public static directly(): ViewThePricing {
    return new ViewThePricing('opens the pricing page', [Navigate.to(ViewThePricing.PATH)]);
  }

  /** For an actor already on the site, on a screen wide enough to show the header links. */
  public static fromTheHeader(): ViewThePricing {
    return new ViewThePricing('follows the Pricing link in the header', [
      Click.on(Header.pricingLink),
      Wait.until(CurrentUrl.path(), equals(ViewThePricing.PATH)),
    ]);
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      ...this.arrival,
      Wait.until(Visibility.of(Pricing.headline), equals(true)),
    );
  }
}
