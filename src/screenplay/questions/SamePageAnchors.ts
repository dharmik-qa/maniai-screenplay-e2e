import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export interface AnchorReport {
  /** Distinct fragment links that point back into the current page. */
  readonly checked: string[];
  /** Those whose fragment does not match any element id. */
  readonly broken: string[];
}

/** Checks that links such as `#pricing` or `/#pricing` land on an element that exists. */
export class SamePageAnchors extends Question<AnchorReport> {
  public readonly description = 'the links that jump to a section of the same page';

  private constructor() {
    super();
  }

  public static onThePage(): SamePageAnchors {
    return new SamePageAnchors();
  }

  public answeredBy(actor: Actor): Promise<AnchorReport> {
    return BrowseTheWeb.as(actor).page.evaluate(() => {
      const fragments = new Set<string>();
      for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')) {
        const samePage = link.origin === location.origin && link.pathname === location.pathname;
        if (samePage && link.hash.length > 1) {
          fragments.add(decodeURIComponent(link.hash.slice(1)));
        }
      }
      const checked = [...fragments];
      return {
        checked,
        broken: checked.filter((fragment) => document.getElementById(fragment) === null),
      };
    });
  }
}
