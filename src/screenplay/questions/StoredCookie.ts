import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

/** Value of a browser cookie, or `undefined` when it has not been set. */
export class StoredCookie extends Question<string | undefined> {
  public readonly description: string;

  private constructor(private readonly cookieName: string) {
    super();
    this.description = `the value of the "${cookieName}" cookie`;
  }

  public static named(cookieName: string): StoredCookie {
    return new StoredCookie(cookieName);
  }

  public async answeredBy(actor: Actor): Promise<string | undefined> {
    const cookies = await BrowseTheWeb.as(actor).page.context().cookies();
    return cookies.find((cookie) => cookie.name === this.cookieName)?.value;
  }
}
