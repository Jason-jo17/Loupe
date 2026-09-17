import * as axe from 'axe-core';
import { AxeFinding, AxeImpact, BoundingBox } from '../types';

export async function runAxeScanOnDocument(targetDoc: Document): Promise<AxeFinding[]> {
  try {
    const results = await axe.run(targetDoc, {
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

    return findings;
  } catch (err) {
    console.error('axe-core scanning failed:', err);
    throw err;
  }
}

/**
 * Parses raw HTML string in an isolated DOM to run axe scan
 */
export async function runAxeScanOnHtmlString(htmlString: string): Promise<AxeFinding[]> {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.top = '-9999px';
  iframe.style.left = '-9999px';
  iframe.style.width = '1440px';
  iframe.style.height = '900px';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      throw new Error('Unable to access iframe document for axe scan');
    }

    doc.open();
    doc.write(htmlString);
    doc.close();

    // Allow styles & layout to calculate
    await new Promise((resolve) => setTimeout(resolve, 150));

    return await runAxeScanOnDocument(doc);
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
}
