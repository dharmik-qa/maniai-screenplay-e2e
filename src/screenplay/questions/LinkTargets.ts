import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

/** Absolute destinations of every link the target matches, in document order. */
export class LinkTargets extends Question<string[]> {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `the destinations of ${target.toString()}`;
  }

  public static of(target: Target): LinkTargets {
    return new LinkTargets(target);
  }

  public answeredBy(actor: Actor): Promise<string[]> {
    return BrowseTheWeb.as(actor)
      .locate(this.target)
      .evaluateAll((links) =>
        links.map((link) => (link instanceof HTMLAnchorElement ? link.href : '')),
      );
  }
}
