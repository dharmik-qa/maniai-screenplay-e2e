import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { BrowseTheWeb } from '@screenplay/abilities';
import { Interaction } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

/** Writes the browser's cookies and local storage to a file, for reuse by later scenarios. */
export class SaveTheSession extends Interaction {
  public readonly description = 'saves the browser session for later scenarios';

  private constructor(private readonly file: string) {
    super();
  }

  public static to(file: string): SaveTheSession {
    return new SaveTheSession(file);
  }

  public async performAs(actor: Actor): Promise<void> {
    await mkdir(path.dirname(this.file), { recursive: true });
    await BrowseTheWeb.as(actor).page.context().storageState({ path: this.file });
  }
}
