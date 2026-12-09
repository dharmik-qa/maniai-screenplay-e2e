import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';

export interface LinkCheck {
  readonly url: string;
  /** Final status after redirects, or 0 when the request itself failed. */
  readonly status: number;
  readonly note?: string;
}

/**
 * HTTP status of documents, fetched without rendering them.
 * Requests go out one at a time to keep the load on the site low.
 */
export class HttpStatus {
  /** Status of the document loaded by the actor's most recent navigation. */
  public static ofTheLastNavigation(): Question<number | undefined> {
    return Question.about('the HTTP status of the last navigation', (actor) =>
      Promise.resolve(BrowseTheWeb.as(actor).lastNavigationStatus),
    );
  }

  public static ofEach(urls: readonly string[]): Question<LinkCheck[]> {
    return Question.about(`the HTTP status of ${urls.length} links`, async (actor) => {
      const { request } = BrowseTheWeb.as(actor).page;
      const checks: LinkCheck[] = [];

      for (const url of urls) {
        try {
          const response = await request.get(url, { failOnStatusCode: false });
          checks.push({ url, status: response.status() });
          await response.dispose();
        } catch (error) {
          const note = error instanceof Error ? error.message.split('\n')[0] : String(error);
          checks.push({ url, status: 0, note });
        }
      }
      return checks;
    });
  }
}
