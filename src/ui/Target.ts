import type { Locator, Page } from '@playwright/test';

export type LocatorFactory = (page: Page) => Locator;

/**
 * A named element (or group of elements) on a page. The locator is resolved only when an
 * interaction or question needs it, so targets can be declared once as static fields.
 */
export class Target {
  private constructor(
    public readonly name: string,
    private readonly factory: LocatorFactory,
  ) {}

  /** Starts a definition: `Target.the('hero headline').locatedBy((page) => ...)`. */
  public static the(name: string): TargetBuilder {
    return new TargetBuilder((factory) => new Target(name, factory));
  }

  public resolveFor(page: Page): Locator {
    return this.factory(page);
  }

  public toString(): string {
    return `the ${this.name}`;
  }
}

export class TargetBuilder {
  public constructor(private readonly build: (factory: LocatorFactory) => Target) {}

  public locatedBy(factory: LocatorFactory): Target {
    return this.build(factory);
  }
}
