import type { Actor } from './Actor';

/** Anything an actor can attempt. The description is written in the third person ("opens ..."). */
export interface Activity {
  readonly description: string;
  performAs(actor: Actor): Promise<void>;
}

/** A single low-level action against the system under test, such as a click. */
export abstract class Interaction implements Activity {
  public abstract readonly description: string;

  public abstract performAs(actor: Actor): Promise<void>;
}

/** A business-level step, expressed in the visitor's vocabulary and built from other activities. */
export abstract class Task implements Activity {
  public abstract readonly description: string;

  public abstract performAs(actor: Actor): Promise<void>;

  /** Composes a one-off task without declaring a class for it. */
  public static where(description: string, ...activities: Activity[]): Task {
    return new ComposedTask(description, activities);
  }
}

class ComposedTask extends Task {
  public constructor(
    public readonly description: string,
    private readonly activities: readonly Activity[],
  ) {
    super();
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(...this.activities);
  }
}
