import { AxeBuilder } from '@axe-core/playwright';
import { test } from '@playwright/test';

import { BrowseTheWeb } from '@screenplay/abilities';
import { Question } from '@screenplay/core';
import type { Actor } from '@screenplay/core';

export type Impact = 'minor' | 'moderate' | 'serious' | 'critical';

export interface Violation {
  readonly rule: string;
  readonly impact: Impact | null;
  readonly help: string;
  readonly helpUrl: string;
  readonly elements: number;
}

/**
 * Runs an axe-core scan of the current page against WCAG 2.1 A and AA rules.
 * The complete axe result is attached to the test report, whatever the outcome,
 * so lower-impact findings stay visible even when a spec only asserts on the worst ones.
 */
export class AccessibilityViolations extends Question<Violation[]> {
  private static readonly WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

  public readonly description = 'the accessibility violations on the page';

  private constructor() {
    super();
  }

  public static onThePage(): AccessibilityViolations {
    return new AccessibilityViolations();
  }

  /** Narrows a scan result to violations of the given impact levels. */
  public static withImpact(violations: readonly Violation[], ...impacts: Impact[]): Violation[] {
    return violations.filter(
      (violation) => violation.impact !== null && impacts.includes(violation.impact),
    );
  }

  public async answeredBy(actor: Actor): Promise<Violation[]> {
    const { page } = BrowseTheWeb.as(actor);
    const results = await new AxeBuilder({ page })
      .withTags(AccessibilityViolations.WCAG_TAGS)
      .analyze();

    await test.info().attach('axe-results.json', {
      body: JSON.stringify(results, null, 2),
      contentType: 'application/json',
    });

    return results.violations.map((violation) => ({
      rule: violation.id,
      impact: violation.impact ?? null,
      help: violation.help,
      helpUrl: violation.helpUrl,
      elements: violation.nodes.length,
    }));
  }
}
