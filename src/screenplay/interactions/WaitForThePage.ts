import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

/** Waits for the browser's load event, i.e. for images and other embedded resources. */
export class WaitForThePage extends Interaction {
  public readonly description = 'waits for the page to finish loading';

  private constructor() {
    super();
  }

  public static toFinishLoading(): WaitForThePage {
    return new WaitForThePage();
  }

  public async performAs(actor: Actor): Promise<void> {
    await BrowseTheWeb.as(actor).page.waitForLoadState('load');
  }
}
