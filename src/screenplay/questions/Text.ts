import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import type { Target } from '@ui/Target';

const tidy = (raw: string): string => raw.replace(/\s+/g, ' ').trim();

/** Rendered text with whitespace collapsed, so line breaks in headings do not matter. */
export class Text extends Question<string> {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `the text of ${target.toString()}`;
  }

  public static of(target: Target): Text {
    return new Text(target);
  }

  /** Text of every element the target matches, in document order. */
  public static ofAll(target: Target): Question<string[]> {
    return Question.about(`the texts of ${target.toString()}`, async (actor) => {
      const texts = await BrowseTheWeb.as(actor).locate(target).allInnerTexts();
      return texts.map(tidy);
    });
  }

  public async answeredBy(actor: Actor): Promise<string> {
    return tidy(await BrowseTheWeb.as(actor).locate(this.target).innerText());
  }
}
