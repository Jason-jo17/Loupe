import { describe, it, expect } from 'vitest';
import { generateStableJsonReport, generateSelfContainedHtmlReport } from '../src/core/report/exporter';
import { AuditRun } from '../src/core/types';

describe('Report Exporter', () => {
  const mockRun: AuditRun = {
    id: 'run-test-123',
    targetUrl: 'http://localhost:5175/sample-site/',
    routes: ['/'],
    activeRoute: '/',
    timestamp: '2026-09-17T12:00:00.000Z',
    status: 'completed',
    captures: [
      {
        id: 'cap-1',
        viewport: { id: 'mobile', name: 'Mobile', width: 375, height: 812 },
        theme: 'light',
        deterministicName: 'root_mobile_light_375x812.png',
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      },
    ],
    findings: [
      {
        id: 'color-contrast',
        ruleId: 'color-contrast',
        impact: 'serious',
        description: 'Ensures the contrast between foreground and background colors meets WCAG 2 AA thresholds',
        help: 'Elements must meet minimum color contrast ratio thresholds',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast',
        selector: 'body > h4',
        html: '<h4>Live Cluster Metrics</h4>',
        failureSummary: 'Fix any of the following: Element has insufficient color contrast of 2.8:1',
      },
    ],
    visualDiffs: {
      'root_mobile_light_375x812.png': {
        passed: true,
        diffPixels: 0,
        totalPixels: 375 * 812,
        diffPercentage: 0,
        diffImageDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        regionGroups: [],
        threshold: 0.2,
      },
    },
    aiCritiques: [
      {
        id: 'critique-1',
        heuristic: 'Flexibility and Efficiency of Use',
        severity: 'medium',
        title: 'Keyboard accelerators',
        observation: 'Add quick action buttons.',
        recommendation: 'Introduce keyboard shortcuts.',
      },
    ],
  };

  it('generates a stable JSON report matching schema v1', () => {
    const jsonStr = generateStableJsonReport(mockRun);
    const parsed = JSON.parse(jsonStr);

    expect(parsed.$schema).toBe('https://loupe.studio/schemas/v1/audit-report.json');
    expect(parsed.generator).toBe('Loupe v0.1.0');
    expect(parsed.target.url).toBe(mockRun.targetUrl);
    expect(parsed.summary.totalFindings).toBe(1);
    expect(parsed.summary.seriousFindings).toBe(1);
    expect(parsed.summary.visualDiffPass).toBe(true);
    expect(parsed.findings[0].id).toBe('color-contrast');
    expect(parsed.findings[0].impact).toBe('serious');
  });

  it('generates a self-contained offline HTML report with inlined styles and data', () => {
    const html = generateSelfContainedHtmlReport(mockRun);

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Loupe Audit Report');
    expect(html).toContain('color-contrast');
    expect(html).toContain('http://localhost:5175/sample-site/');
    expect(html).toContain('data:image/png;base64');
    expect(html).toContain('Flexibility and Efficiency of Use');
  });
});
