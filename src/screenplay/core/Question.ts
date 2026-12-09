import type { Actor } from './Actor';

/**
 * Reads a piece of state from the system under test.
 * The description is a noun phrase ("the text of the hero headline").
 */
export abstract class Question<T> {
  public abstract readonly description: string;

  public abstract answeredBy(actor: Actor): Promise<T>;

  /** Builds a question from a function, for answers that do not deserve their own class. */
  public static about<T>(description: string, answer: (actor: Actor) => Promise<T>): Question<T> {
    return new AdHocQuestion(description, answer);
  }
}

class AdHocQuestion<T> extends Question<T> {
  public constructor(
    public readonly description: string,
    private readonly answer: (actor: Actor) => Promise<T>,
  ) {
    super();
  }

  public answeredBy(actor: Actor): Promise<T> {
    return this.answer(actor);
  }
}
