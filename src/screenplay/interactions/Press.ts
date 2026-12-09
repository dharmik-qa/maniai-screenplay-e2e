import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export class Press extends Interaction {
  public readonly description: string;

  private constructor(private readonly key: string) {
    super();
    this.description = `presses the ${key} key`;
  }

  /** Key names follow Playwright's keyboard API, e.g. `Enter`, `Escape`, `Tab`. */
  public static the(key: string): Press {
    return new Press(key);
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).page.keyboard.press(this.key);
  }
}
