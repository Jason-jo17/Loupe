import * as axe from 'axe-core';
import { AxeFinding, AxeImpact, DogfoodResult } from '../types';

export async function runDogfoodAxeScan(): Promise<DogfoodResult> {
  try {
    const results = await axe.run(document.body, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
    });

    const violations: AxeFinding[] = [];

    for (const v of results.violations) {
      for (let i = 0; i < v.nodes.length; i++) {
        const node = v.nodes[i];
        violations.push({
          id: `dogfood-${v.id}-${i}`,
          ruleId: v.id,
          impact: (v.impact as AxeImpact) || 'minor',
          description: v.description,
          help: v.help,
          helpUrl: v.helpUrl,
          selector: node.target.join(' '),
          html: node.html,
        });
      }
    }

    return {
      timestamp: new Date().toISOString(),
      violationsCount: violations.length,
      passed: violations.length === 0,
      violations,
    };
  } catch (err) {
    console.error('Dogfood axe scan execution failed:', err);
    throw err;
  }
}
