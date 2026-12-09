import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export class ScrollTo extends Interaction {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `scrolls to ${target.toString()}`;
  }

  public static the(target: Target): ScrollTo {
    return new ScrollTo(target);
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).locate(this.target).scrollIntoViewIfNeeded();
  }
}
