/**
 * Something an actor can do, usually by wrapping a tool such as a browser page.
 * Activities and questions look abilities up through {@link Actor.abilityTo}.
 */
export abstract class Ability {
  /** Short phrase used in error messages, e.g. "browse the web". */
  public abstract readonly summary: string;
}

/** Class reference used as a lookup key. Also fits abilities with a private constructor. */
export interface AbilityType<A extends Ability> {
  readonly name: string;
  readonly prototype: A;
}
