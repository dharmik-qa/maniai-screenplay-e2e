import type { Credentials } from '@config/env';
import { Ability } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

/** Lets an actor identify as a registered member, using credentials supplied by the environment. */
export class Authenticate extends Ability {
  public readonly summary = 'authenticate as a registered member';

  private constructor(private readonly credentials: Credentials) {
    super();
  }

  public static with(credentials: Credentials): Authenticate {
    return new Authenticate(credentials);
  }

  public static as(actor: Actor): Authenticate {
    return actor.abilityTo(Authenticate);
  }

  public get email(): string {
    return this.credentials.email;
  }

  public get password(): string {
    return this.credentials.password;
  }
}
