import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

/** Whether the target is rendered right now. Does not wait; pair it with `Wait` when needed. */
export class Visibility extends Question<boolean> {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `the visibility of ${target.toString()}`;
  }

  public static of(target: Target): Visibility {
    return new Visibility(target);
  }

  public answeredBy(actor: Actor): Promise<boolean> {
    return BrowseTheWeb.as(actor).locate(this.target).isVisible();
  }
}
