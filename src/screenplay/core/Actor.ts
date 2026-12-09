import { test } from '@playwright/test';

import type { Ability, AbilityType } from './Ability';
import type { Activity } from './Activity';
import type { Question } from './Question';

/**
 * The person (or system) interacting with the product. An actor owns abilities, performs
 * activities and asks questions; every one of those is reported as a `test.step`, so the
 * HTML report reads as a narrative of what the actor did.
 */
export class Actor {
  private constructor(
    public readonly name: string,
    public readonly persona: string | undefined,
    private readonly abilities: ReadonlyMap<AbilityType<Ability>, Ability>,
  ) {}

  public static named(name: string): Actor {
    return new Actor(name, undefined, new Map());
  }

  /** Adds a short persona, e.g. "a visiting marketer", shown in error messages. */
  public whoIs(persona: string): Actor {
    return new Actor(this.name, persona, this.abilities);
  }

  public whoCan(...abilities: Ability[]): Actor {
    const granted = new Map(this.abilities);
    for (const ability of abilities) {
      granted.set(ability.constructor, ability);
    }
    return new Actor(this.name, this.persona, granted);
  }

  public abilityTo<A extends Ability>(type: AbilityType<A>): A {
    const ability = this.abilities.get(type);
    if (ability === undefined) {
      throw new Error(
        `${this.toString()} does not have the ${type.name} ability. ` +
          `Grant it with actor.whoCan(${type.name}...).`,
      );
    }
    return ability as A;
  }

  public async attemptsTo(...activities: Activity[]): Promise<void> {
    for (const activity of activities) {
      await test.step(`${this.name} ${activity.description}`, () => activity.performAs(this));
    }
  }

  public async asks<T>(question: Question<T>): Promise<T> {
    return test.step(`${this.name} asks for ${question.description}`, () =>
      question.answeredBy(this));
  }

  public toString(): string {
    return this.persona === undefined ? this.name : `${this.name}, ${this.persona}`;
  }
}
