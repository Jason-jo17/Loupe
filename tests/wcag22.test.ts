// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { evaluateWcag22Rules } from '../src/core/a11y/wcag22';

describe('WCAG 2.2 Level AA Rule Evaluator', () => {
  it('detects interactive elements failing Target Size Minimum (2.5.8)', () => {
    const container = document.createElement('div');
    
    // Create an undersized button (16x16px)
    const smallBtn = document.createElement('button');
    smallBtn.id = 'undersized-btn';
    smallBtn.textContent = 'x';
    // Mock getBoundingClientRect
    smallBtn.getBoundingClientRect = () => ({
      x: 10,
      y: 10,
      width: 16,
      height: 16,
      top: 10,
      left: 10,
      right: 26,
      bottom: 26,
      toJSON: () => {},
    });
    Object.defineProperty(smallBtn, 'offsetWidth', { value: 16 });
    Object.defineProperty(smallBtn, 'offsetHeight', { value: 16 });
    
    container.appendChild(smallBtn);

    const findings = evaluateWcag22Rules(container);
    const targetSizeFinding = findings.find(f => f.ruleId === 'wcag22-target-size');

    expect(targetSizeFinding).toBeDefined();
    expect(targetSizeFinding?.impact).toBe('moderate');
    expect(targetSizeFinding?.selector).toBe('#undersized-btn');
    expect(targetSizeFinding?.description).toContain('smaller than 24x24 CSS pixels');
  });

  it('passes compliant interactive elements exceeding 24x24px with visible focus indicators', () => {
    const container = document.createElement('div');
    
    // Create a standard compliant button (48x48px with focus ring class)
    const largeBtn = document.createElement('button');
    largeBtn.id = 'compliant-btn';
    largeBtn.textContent = 'Submit';
    largeBtn.className = 'px-4 py-2 focus:ring-2 focus-visible';
    largeBtn.getBoundingClientRect = () => ({
      x: 10,
      y: 10,
      width: 48,
      height: 48,
      top: 10,
      left: 10,
      right: 58,
      bottom: 58,
      toJSON: () => {},
    });
    Object.defineProperty(largeBtn, 'offsetWidth', { value: 48 });
    Object.defineProperty(largeBtn, 'offsetHeight', { value: 48 });
    
    container.appendChild(largeBtn);

    const findings = evaluateWcag22Rules(container);
    const targetSizeFails = findings.filter(f => f.ruleId === 'wcag22-target-size');
    const focusFails = findings.filter(f => f.ruleId === 'wcag22-focus-appearance');

    expect(targetSizeFails.length).toBe(0);
    expect(focusFails.length).toBe(0);
  });

  it('detects focus outline suppression (2.4.13 Focus Appearance)', () => {
    const container = document.createElement('div');
    
    const unstyledBtn = document.createElement('button');
    unstyledBtn.id = 'no-focus-btn';
    unstyledBtn.textContent = 'Action';
    unstyledBtn.style.outline = 'none';
    unstyledBtn.getBoundingClientRect = () => ({
      x: 0,
      y: 0,
      width: 36,
      height: 36,
      top: 0,
      left: 0,
      right: 36,
      bottom: 36,
      toJSON: () => {},
    });
    Object.defineProperty(unstyledBtn, 'offsetWidth', { value: 36 });
    Object.defineProperty(unstyledBtn, 'offsetHeight', { value: 36 });

    container.appendChild(unstyledBtn);

    const findings = evaluateWcag22Rules(container);
    const focusFinding = findings.find(f => f.ruleId === 'wcag22-focus-appearance');

    expect(focusFinding).toBeDefined();
    expect(focusFinding?.impact).toBe('serious');
  });
});
