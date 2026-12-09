import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export interface ProblemReport {
  /** Messages of exceptions the page's own scripts did not catch. */
  readonly scriptErrors: string[];
  /** Responses with a 4xx or 5xx status, formatted as "404 https://...". */
  readonly failedRequests: string[];
}

/** What went wrong since the actor started browsing, limited to the given origins. */
export class BrowsingProblems extends Question<ProblemReport> {
  public readonly description: string;

  private constructor(private readonly origins: readonly string[]) {
    super();
    this.description = `the script errors and failed requests on ${origins.join(', ')}`;
  }

  public static on(...origins: string[]): BrowsingProblems {
    return new BrowsingProblems(origins.map((origin) => new URL(origin).origin));
  }

  public answeredBy(actor: Actor): Promise<ProblemReport> {
    const browser = BrowseTheWeb.as(actor);
    return Promise.resolve({
      scriptErrors: [...browser.uncaughtScriptErrors],
      failedRequests: browser.failedResponses
        .filter((response) => this.origins.includes(new URL(response.url).origin))
        .map((response) => `${response.status} ${response.url}`),
    });
  }
}
