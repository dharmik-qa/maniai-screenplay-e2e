import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export class Fill extends Interaction {
  public readonly description: string;

  private constructor(
    private readonly target: Target,
    private readonly value: string,
    private readonly concealed: boolean,
  ) {
    super();
    const shown = concealed ? 'a concealed value' : `"${value}"`;
    this.description = `fills in ${target.toString()} with ${shown}`;
  }

  /** Starts the sentence: `Fill.in(LoginPage.emailField).with('someone@example.com')`. */
  public static in(target: Target): FillBuilder {
    return new FillBuilder(
      (value) => new Fill(target, value, false),
      (value) => new Fill(target, value, true),
    );
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).locate(this.target).fill(this.value);
  }
}

export class FillBuilder {
  public constructor(
    private readonly plain: (value: string) => Fill,
    private readonly concealed: (value: string) => Fill,
  ) {}

  public with(value: string): Fill {
    return this.plain(value);
  }

  /** Same as {@link with}, but keeps the value out of step titles and reports. */
  public withConcealed(value: string): Fill {
    return this.concealed(value);
  }
}
