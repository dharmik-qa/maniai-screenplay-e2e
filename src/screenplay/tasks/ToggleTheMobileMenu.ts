import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Click, Wait } from '@screenplay/interactions';
import { Attribute } from '@screenplay/questions';
import { MobileMenu } from '@ui/MobileMenu';

/** Opens or closes the navigation menu shown on narrow screens. */
export class ToggleTheMobileMenu extends Task {
  private constructor(
    public readonly description: string,
    private readonly expanded: 'true' | 'false',
  ) {
    super();
  }

  public static open(): ToggleTheMobileMenu {
    return new ToggleTheMobileMenu('opens the mobile menu', 'true');
  }

  public static closed(): ToggleTheMobileMenu {
    return new ToggleTheMobileMenu('closes the mobile menu', 'false');
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(MobileMenu.toggle),
      Wait.until(Attribute.named('aria-expanded').of(MobileMenu.toggle), equals(this.expanded)),
    );
  }
}
