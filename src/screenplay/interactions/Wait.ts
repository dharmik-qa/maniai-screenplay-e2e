import { setTimeout as pause } from 'node:timers/promises';

import { Interaction } from '@screenplay/core';
import type { Actor, Expectation, Question } from '@screenplay/core';

/**
 * Synchronises with the page by polling a question until its answer meets an expectation.
 * Fails with the last answer it saw when the expectation is not met in time.
 */
export class Wait<T> extends Interaction {
  private static readonly DEFAULT_TIMEOUT_MS = 10_000;
  private static readonly POLL_INTERVAL_MS = 100;

  public readonly description: string;

  private constructor(
    private readonly question: Question<T>,
    private readonly expectation: Expectation<T>,
    private readonly timeoutMs: number,
  ) {
    super();
    this.description = `waits until ${question.description} ${expectation.description}`;
  }

  public static until<T>(question: Question<T>, expectation: Expectation<T>): Wait<T> {
    return new Wait(question, expectation, Wait.DEFAULT_TIMEOUT_MS);
  }

  public forUpTo(timeoutMs: number): Wait<T> {
    return new Wait(this.question, this.expectation, timeoutMs);
  }

  public async performAs(actor: Actor): Promise<void> {
    const deadline = Date.now() + this.timeoutMs;
    let lastSeen: string;

    for (;;) {
      try {
        const answer = await this.question.answeredBy(actor);
        if (this.expectation.isMetBy(answer)) {
          return;
        }
        lastSeen = `last answer: ${JSON.stringify(answer)}`;
      } catch (error) {
        lastSeen = `last error: ${error instanceof Error ? error.message : String(error)}`;
      }

      if (Date.now() >= deadline) {
        throw new Error(
          `Waited ${this.timeoutMs} ms, but ${this.question.description} never met ` +
            `"${this.expectation.description}" (${lastSeen}).`,
        );
      }
      await pause(Wait.POLL_INTERVAL_MS);
    }
  }
}
