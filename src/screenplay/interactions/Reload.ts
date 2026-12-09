import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export class Reload extends Interaction {
  public readonly description = 'reloads the page';

  private constructor() {
    super();
  }

  public static thePage(): Reload {
    return new Reload();
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).page.reload({ waitUntil: 'domcontentloaded' });
  }
}
