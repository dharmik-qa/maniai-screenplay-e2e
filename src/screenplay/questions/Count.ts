import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export class Count extends Question<number> {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `the number of ${target.name}`;
  }

  public static of(target: Target): Count {
    return new Count(target);
  }

  public answeredBy(actor: Actor): Promise<number> {
    return BrowseTheWeb.as(actor).locate(this.target).count();
  }
}
