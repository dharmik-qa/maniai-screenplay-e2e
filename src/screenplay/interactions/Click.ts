import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export class Click extends Interaction {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `clicks on ${target.toString()}`;
  }

  public static on(target: Target): Click {
    return new Click(target);
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).locate(this.target).click();
  }
}
