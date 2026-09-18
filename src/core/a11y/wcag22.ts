import { AxeFinding, BoundingBox } from '../types';

/**
 * WCAG 2.2 Level AA Specific Rule Evaluators
 * 
 * Implements checks for newly introduced WCAG 2.2 criteria:
 * - 2.5.8 Target Size (Minimum) (Level AA)
 * - 2.4.13 Focus Appearance (Minimum) (Level AA)
 */

export function evaluateWcag22Rules(root: HTMLElement | Document): AxeFinding[] {
  const findings: AxeFinding[] = [];
  const targetDoc = root instanceof Document ? root : root.ownerDocument || document;
  const win = targetDoc.defaultView || window;

  const interactiveSelector = [
    'button:not([disabled])',
    'a[href]',
    'input:not([type="hidden"]):not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[role="button"]:not([aria-disabled="true"])',
    '[role="link"]:not([aria-disabled="true"])',
    '[role="checkbox"]:not([aria-disabled="true"])',
    '[role="radio"]:not([aria-disabled="true"])',
    '[role="switch"]:not([aria-disabled="true"])',
    '[role="tab"]:not([aria-disabled="true"])',
  ].join(', ');

  const elements = Array.from(root.querySelectorAll<HTMLElement>(interactiveSelector));

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    
    // Ignore hidden or detached elements
    if (el.offsetWidth === 0 && el.offsetHeight === 0) continue;
    if (el.getAttribute('aria-hidden') === 'true') continue;

    let style: CSSStyleDeclaration | null = null;
    try {
      style = win.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
    } catch {
      // If getComputedStyle unavailable, proceed
    }

    const rect = el.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);

    const boundingBox: BoundingBox = {
      x: Math.round(rect.x + (win.scrollX || 0)),
      y: Math.round(rect.y + (win.scrollY || 0)),
      width,
      height,
    };

    const selector = getUniqueSelector(el);
    const htmlSnippet = el.outerHTML.slice(0, 150) + (el.outerHTML.length > 150 ? '...' : '');

    // 1. WCAG 2.2 SC 2.5.8: Target Size (Minimum)
    // Target size must be at least 24x24 CSS pixels unless inline in a text sentence
    const isInlineText = style?.display === 'inline' || (el.tagName.toLowerCase() === 'a' && el.parentElement?.tagName.toLowerCase() === 'p');
    
    if (!isInlineText && (width < 24 || height < 24) && width > 0 && height > 0) {
      findings.push({
        id: `wcag22-target-size-${i}-${Date.now().toString(36)}`,
        ruleId: 'wcag22-target-size',
        impact: 'moderate',
        description: `Interactive target is smaller than 24x24 CSS pixels (${width}x${height}px). WCAG 2.2 SC 2.5.8 requires at least 24x24px to prevent input error.`,
        help: 'Ensure touch and click targets are at least 24 by 24 CSS pixels or have sufficient spacing from adjacent targets.',
        helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html',
        selector,
        html: htmlSnippet,
        boundingBox,
      });
    }

    // 2. WCAG 2.2 SC 2.4.13: Focus Appearance (Minimum)
    // Detect elements that suppress focus outlines without a compensating visible ring
    const inlineOutline = el.style.outline;
    const inlineBoxShadow = el.style.boxShadow;
    const styleOutline = style?.outlineStyle;
    const styleOutlineWidth = style?.outlineWidth;

    if (
      (inlineOutline === 'none' || inlineOutline === '0' || styleOutline === 'none' || styleOutlineWidth === '0px') &&
      (!inlineBoxShadow || inlineBoxShadow === 'none') &&
      !el.classList.contains('focus-visible') &&
      !el.classList.contains('focus:ring-2') &&
      !el.getAttribute('class')?.includes('focus:')
    ) {
      // Check if explicit focus-visible CSS is active on Loupe dogfood
      const hasTailwindFocusRing = el.className && typeof el.className === 'string' && el.className.includes('focus');
      if (!hasTailwindFocusRing && el.tagName.toLowerCase() !== 'body') {
        findings.push({
          id: `wcag22-focus-appearance-${i}-${Date.now().toString(36)}`,
          ruleId: 'wcag22-focus-appearance',
          impact: 'serious',
          description: `Focus outline is suppressed on interactive element (${selector}) without a visible focus ring replacement.`,
          help: 'Ensure interactive elements have a visible, high-contrast focus indicator conforming to WCAG 2.2 SC 2.4.13.',
          helpUrl: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html',
          selector,
          html: htmlSnippet,
          boundingBox,
        });
      }
    }
  }

  return findings;
}

function getUniqueSelector(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  
  let path = '';
  let current: HTMLElement | null = el;
  
  while (current && current.nodeType === Node.ELEMENT_NODE && current.tagName.toLowerCase() !== 'body') {
    let tag = current.tagName.toLowerCase();
    if (current.className && typeof current.className === 'string') {
      const classes = current.className.trim().split(/\s+/).filter(c => !c.includes(':') && !c.includes('/'));
      if (classes.length > 0) {
        tag += `.${classes[0]}`;
      }
    }
    path = tag + (path ? ` > ${path}` : '');
    current = current.parentElement;
  }
  
  return path || el.tagName.toLowerCase();
}
