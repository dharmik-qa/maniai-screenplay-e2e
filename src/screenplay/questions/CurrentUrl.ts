import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export class CurrentUrl extends Question<string> {
  public readonly description = 'the current URL';

  private constructor() {
    super();
  }

  public static ofThePage(): CurrentUrl {
    return new CurrentUrl();
  }

  /** Only the path, without origin, query string or fragment. */
  public static path(): Question<string> {
    return Question.about('the path of the current URL', (actor) =>
      Promise.resolve(new URL(BrowseTheWeb.as(actor).page.url()).pathname),
    );
  }

  public answeredBy(actor: Actor): Promise<string> {
    return Promise.resolve(BrowseTheWeb.as(actor).page.url());
  }
}
