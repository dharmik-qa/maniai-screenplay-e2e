import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, ScrollTo, Wait } from '@screenplay/interactions';
import { Attribute } from '@screenplay/questions';
import { ExampleGallery } from '@ui/ExampleGallery';

export class FilterTheExamples extends Task {
  public readonly description: string;

  private constructor(private readonly filterName: string) {
    super();
    this.description = `filters the example gallery by "${filterName}"`;
  }

  public static by(filterName: string): FilterTheExamples {
    return new FilterTheExamples(filterName);
  }

  public async performAs(actor: Actor): Promise<void> {
    const filter = ExampleGallery.filter(this.filterName);
    await actor.attemptsTo(
      ScrollTo.the(filter),
      Click.on(filter),
      Wait.until(Attribute.named('aria-pressed').of(filter), equals('true')),
    );
  }
}
