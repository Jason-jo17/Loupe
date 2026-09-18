import * as axe from 'axe-core';
import { AxeFinding, AxeImpact, BoundingBox } from '../types';
import { evaluateWcag22Rules } from './wcag22';

export async function runAxeScanOnDocument(targetDoc: Document): Promise<AxeFinding[]> {
  try {
    const context = targetDoc.body || targetDoc.documentElement;
    const results = await axe.run(context, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    });

    const findings: AxeFinding[] = [];

    for (const violation of results.violations) {
      for (let i = 0; i < violation.nodes.length; i++) {
        const node = violation.nodes[i];
        const selector = node.target.join(' ');
        
        let boundingBox: BoundingBox | undefined;
        try {
          const el = targetDoc.querySelector(selector);
          if (el) {
            const rect = el.getBoundingClientRect();
            boundingBox = {
              x: Math.round(rect.x + (targetDoc.defaultView?.scrollX || 0)),
              y: Math.round(rect.y + (targetDoc.defaultView?.scrollY || 0)),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            };
          }
        } catch {
          // Fallback if selector is complex
        }

        findings.push({
          id: `${violation.id}-${i}-${Date.now().toString(36)}`,
          ruleId: violation.id,
          impact: (violation.impact as AxeImpact) || 'minor',
          description: violation.description,
          help: violation.help,
          helpUrl: violation.helpUrl,
          selector,
          html: node.html,
          boundingBox,
        });
      }
    }

    // Evaluate WCAG 2.2 Level AA additional criteria (Target Size & Focus Appearance)
    try {
      const wcag22Findings = evaluateWcag22Rules(context);
      findings.push(...wcag22Findings);
    } catch (e) {
      console.warn('WCAG 2.2 rule evaluation non-fatal warning:', e);
    }

    return findings;
  } catch (err) {
    console.error('axe-core scanning failed:', err);
    throw err;
  }
}

/**
 * Parses raw HTML string in a same-realm sandbox container to run axe scan without cross-realm iframe errors
 */
export async function runAxeScanOnHtmlString(htmlString: string): Promise<AxeFinding[]> {
  const container = document.createElement('div');
  container.id = 'axe-isolated-sandbox';
  container.style.position = 'fixed';
  container.style.top = '-99999px';
  container.style.left = '-99999px';
  container.style.width = '1440px';
  container.style.minHeight = '900px';
  container.style.overflow = 'hidden';
  container.style.pointerEvents = 'none';

  // Extract body content or inject directly
  const bodyMatch = htmlString.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  container.innerHTML = bodyMatch ? bodyMatch[1] : htmlString;
  document.body.appendChild(container);

  try {
    // Allow styles & layout to compute
    await new Promise((resolve) => setTimeout(resolve, 50));

    const results = await axe.run(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    });

    const findings: AxeFinding[] = [];

    for (const violation of results.violations) {
      for (let i = 0; i < violation.nodes.length; i++) {
        const node = violation.nodes[i];
        const selector = node.target.join(' ');

        let boundingBox: BoundingBox | undefined;
        try {
          const el = container.querySelector(selector);
          if (el) {
            const rect = el.getBoundingClientRect();
            boundingBox = {
              x: Math.round(rect.x),
              y: Math.round(rect.y),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            };
          }
        } catch {
          // Fallback if selector is complex
        }

        findings.push({
          id: `${violation.id}-${i}-${Date.now().toString(36)}`,
          ruleId: violation.id,
          impact: (violation.impact as AxeImpact) || 'minor',
          description: violation.description,
          help: violation.help,
          helpUrl: violation.helpUrl,
          selector,
          html: node.html,
          boundingBox,
        });
      }
    }

    // Evaluate WCAG 2.2 Level AA additional criteria (Target Size & Focus Appearance)
    try {
      const wcag22Findings = evaluateWcag22Rules(container);
      findings.push(...wcag22Findings);
    } catch (e) {
      console.warn('WCAG 2.2 rule evaluation non-fatal warning:', e);
    }

    return findings;
  } catch (err) {
    console.error('axe-core scanning failed:', err);
    throw err;
  } finally {
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }
}
