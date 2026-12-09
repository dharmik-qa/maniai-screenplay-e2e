import { equals, Task } from '@screenplay/core';
import type { Activity, Actor } from '@screenplay/core';
import { Focus, Hover, Press, Wait } from '@screenplay/interactions';
import { Attribute } from '@screenplay/questions';
import { Header } from '@ui/Header';
import type { HeaderMenu } from '@ui/Header';

/**
 * Opens one of the header's drop-down menus on a wide screen.
 * The menus open on hover, so a mouse click (which hovers first) would toggle them shut again.
 */
export class OpenTheHeaderMenu extends Task {
  private constructor(
    public readonly description: string,
    private readonly menu: HeaderMenu,
    private readonly gesture: readonly Activity[],
  ) {
    super();
  }

  public static called(menu: HeaderMenu): OpenTheHeaderMenu {
    return new OpenTheHeaderMenu(`opens the ${menu} menu with the mouse`, menu, [
      Hover.over(Header.menuButton(menu)),
    ]);
  }

  public withTheKeyboard(): OpenTheHeaderMenu {
    return new OpenTheHeaderMenu(`opens the ${this.menu} menu with the keyboard`, this.menu, [
      Focus.on(Header.menuButton(this.menu)),
      Press.the('Enter'),
    ]);
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      ...this.gesture,
      Wait.until(Attribute.named('aria-expanded').of(Header.menuButton(this.menu)), equals('true')),
    );
  }
}
