import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export interface PageMetadata {
  readonly title: string;
  readonly language: string;
  readonly description: string | null;
  readonly canonical: string | null;
  readonly robots: string | null;
  readonly openGraph: {
    readonly type: string | null;
    readonly title: string | null;
    readonly description: string | null;
    readonly url: string | null;
    readonly image: string | null;
  };
  readonly twitterCard: string | null;
}

/** Search-engine and social-sharing metadata from the document head. */
export class PageMeta extends Question<PageMetadata> {
  public readonly description = 'the metadata in the document head';

  private constructor() {
    super();
  }

  public static ofThePage(): PageMeta {
    return new PageMeta();
  }

  public answeredBy(actor: Actor): Promise<PageMetadata> {
    return BrowseTheWeb.as(actor).page.evaluate(() => {
      const content = (selector: string): string | null =>
        document.head.querySelector<HTMLMetaElement>(selector)?.content ?? null;

      return {
        title: document.title,
        language: document.documentElement.lang,
        description: content('meta[name="description"]'),
        canonical:
          document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? null,
        robots: content('meta[name="robots"]'),
        openGraph: {
          type: content('meta[property="og:type"]'),
          title: content('meta[property="og:title"]'),
          description: content('meta[property="og:description"]'),
          url: content('meta[property="og:url"]'),
          image: content('meta[property="og:image"]'),
        },
        twitterCard: content('meta[name="twitter:card"]'),
      };
    });
  }
}
