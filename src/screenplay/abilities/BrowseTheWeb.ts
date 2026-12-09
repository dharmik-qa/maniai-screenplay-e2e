import type { Locator, Page } from '@playwright/test';

import { Ability } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

export interface FailedResponse {
  readonly status: number;
  readonly url: string;
}

/**
 * Lets an actor drive a Playwright page. It also keeps a small log of what went wrong while
 * browsing (uncaught script errors, error responses) so questions can report on it.
 */
export class BrowseTheWeb extends Ability {
  public readonly summary = 'browse the web';

  private readonly scriptErrors: string[] = [];
  private readonly errorResponses: FailedResponse[] = [];
  private navigationStatus: number | undefined;

  private constructor(public readonly page: Page) {
    super();
    page.on('pageerror', (error) => this.scriptErrors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) {
        this.errorResponses.push({ status: response.status(), url: response.url() });
      }
    });
  }

  public static using(page: Page): BrowseTheWeb {
    return new BrowseTheWeb(page);
  }

  public static as(actor: Actor): BrowseTheWeb {
    return actor.abilityTo(BrowseTheWeb);
  }

  public locate(target: Target): Locator {
    return target.resolveFor(this.page);
  }

  /**
   * Opens an absolute URL, or a path relative to the configured base URL.
   * Returns once the document is parsed and its scripts have run; images and video may
   * still be loading, so tasks wait for the elements they need.
   */
  public async open(address: string): Promise<void> {
    const response = await this.page.goto(address, { waitUntil: 'domcontentloaded' });
    this.navigationStatus = response?.status();
  }

  /** HTTP status of the document loaded by the most recent {@link open} call. */
  public get lastNavigationStatus(): number | undefined {
    return this.navigationStatus;
  }

  public get uncaughtScriptErrors(): readonly string[] {
    return [...this.scriptErrors];
  }

  public get failedResponses(): readonly FailedResponse[] {
    return [...this.errorResponses];
  }
}
