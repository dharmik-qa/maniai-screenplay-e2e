import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Attribute } from '@screenplay/questions';
import { PricingFaq } from '@ui/PricingFaq';

export class RevealTheAnswer extends Task {
  public readonly description: string;

  private constructor(private readonly question: string) {
    super();
    this.description = `opens the answer to "${question}"`;
  }

  public static to(question: string): RevealTheAnswer {
    return new RevealTheAnswer(question);
  }

  public async performAs(actor: Actor): Promise<void> {
    const toggle = PricingFaq.question(this.question);
    await actor.attemptsTo(
      Click.on(toggle),
      Wait.until(Attribute.named('aria-expanded').of(toggle), equals('true')),
    );
  }
}
