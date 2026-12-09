import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Attribute } from '@screenplay/questions';
import { MobileMenu } from '@ui/MobileMenu';
import type { MobileMenuGroup } from '@ui/MobileMenu';

export class ExpandTheMobileMenuGroup extends Task {
  public readonly description: string;

  private constructor(private readonly group: MobileMenuGroup) {
    super();
    this.description = `expands the ${group} group in the mobile menu`;
  }

  public static called(group: MobileMenuGroup): ExpandTheMobileMenuGroup {
    return new ExpandTheMobileMenuGroup(group);
  }

  public async performAs(actor: Actor): Promise<void> {
    const toggle = MobileMenu.groupToggle(this.group);
    await actor.attemptsTo(
      Click.on(toggle),
      Wait.until(Attribute.named('aria-expanded').of(toggle), equals('true')),
    );
  }
}
