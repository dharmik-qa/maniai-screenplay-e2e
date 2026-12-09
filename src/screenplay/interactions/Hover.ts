import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export class Hover extends Interaction {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `hovers over ${target.toString()}`;
  }

  public static over(target: Target): Hover {
    return new Hover(target);
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).locate(this.target).hover();
  }
}
