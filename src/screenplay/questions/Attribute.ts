import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

/** Value of an HTML attribute, or `null` when the element does not carry it. */
export class Attribute extends Question<string | null> {
  public readonly description: string;

  private constructor(
    private readonly attribute: string,
    private readonly target: Target,
  ) {
    super();
    this.description = `the "${attribute}" attribute of ${target.toString()}`;
  }

  /** Starts the sentence: `Attribute.named('aria-expanded').of(Header.featuresMenuButton)`. */
  public static named(attribute: string): AttributeBuilder {
    return new AttributeBuilder((target) => new Attribute(attribute, target));
  }

  public answeredBy(actor: Actor): Promise<string | null> {
    return BrowseTheWeb.as(actor).locate(this.target).getAttribute(this.attribute);
  }
}

export class AttributeBuilder {
  public constructor(private readonly build: (target: Target) => Attribute) {}

  public of(target: Target): Attribute {
    return this.build(target);
  }
}
