import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export class Navigate extends Interaction {
  public readonly description: string;

  private constructor(private readonly address: string) {
    super();
    this.description = `navigates to ${address}`;
  }

  /** Accepts an absolute URL or a path relative to the base URL, e.g. `/pricing`. */
  public static to(address: string): Navigate {
    return new Navigate(address);
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).open(this.address);
  }
}
