import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export class Focus extends Interaction {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `moves keyboard focus to ${target.toString()}`;
  }

  public static on(target: Target): Focus {
    return new Focus(target);
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).locate(this.target).focus();
  }
}
