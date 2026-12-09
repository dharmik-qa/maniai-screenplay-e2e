/**
 * A condition an answer can be held against. Used by the `Wait` interaction to synchronise
 * with the page; assertions in specs use Playwright's `expect` on the answers instead.
 * Descriptions complete the sentence "<question> ...", e.g. "equals true".
 */
export interface Expectation<T> {
  readonly description: string;
  isMetBy(actual: T): boolean;
}

export function equals<T>(expected: T): Expectation<T> {
  return {
    description: `equals ${JSON.stringify(expected)}`,
    isMetBy: (actual) => actual === expected,
  };
}

export function isLessThan(threshold: number): Expectation<number> {
  return {
    description: `is less than ${threshold}`,
    isMetBy: (actual) => actual < threshold,
  };
}

export function not<T>(expectation: Expectation<T>): Expectation<T> {
  return {
    description: `no longer ${expectation.description}`,
    isMetBy: (actual) => !expectation.isMetBy(actual),
  };
}
