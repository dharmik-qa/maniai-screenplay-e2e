import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Attribute } from '@screenplay/questions';
import { Pricing } from '@ui/Pricing';
import type { BillingPeriod } from '@ui/Pricing';

export class SwitchBilling extends Task {
  public readonly description: string;

  private constructor(private readonly period: BillingPeriod) {
    super();
    this.description = `switches the prices to ${period.toLowerCase()} billing`;
  }

  public static to(period: BillingPeriod): SwitchBilling {
    return new SwitchBilling(period);
  }

  public async performAs(actor: Actor): Promise<void> {
    const option = Pricing.billingOption(this.period);
    await actor.attemptsTo(
      Click.on(option),
      Wait.until(Attribute.named('aria-checked').of(option), equals('true')),
    );
  }
}
