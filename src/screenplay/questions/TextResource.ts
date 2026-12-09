import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

/** Body of a plain-text or XML resource such as robots.txt, fetched without rendering it. */
export class TextResource extends Question<string> {
  public readonly description: string;

  private constructor(private readonly url: string) {
    super();
    this.description = `the content of ${url}`;
  }

  public static at(url: string): TextResource {
    return new TextResource(url);
  }

  public async answeredBy(actor: Actor): Promise<string> {
    const response = await BrowseTheWeb.as(actor).page.request.get(this.url);
    if (!response.ok()) {
      throw new Error(`GET ${this.url} answered ${response.status()}`);
    }
    return response.text();
  }
}
