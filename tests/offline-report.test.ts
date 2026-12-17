import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import { generateSelfContainedHtmlReport } from '../src/core/report/exporter';
import { AuditRun } from '../src/core/types';

describe('Offline Report Self-Contained Integrity', () => {
  const sampleRun: AuditRun = {
    id: 'run-offline-test',
    targetUrl: 'http://localhost:5175/sample-site/',
    routes: ['/'],
    activeRoute: '/',
    timestamp: new Date().toISOString(),
    status: 'completed',
    captures: [
      {
        id: 'cap-mobile',
        viewport: { id: 'mobile', name: 'Mobile', width: 375, height: 812 },
        theme: 'light',
        deterministicName: 'root_mobile_light_375x812.png',
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      },
      {
        id: 'cap-desktop',
        viewport: { id: 'desktop', name: 'Desktop', width: 1440, height: 900 },
        theme: 'dark',
        deterministicName: 'root_desktop_dark_1440x900.png',
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      },
    ],
    findings: [
      {
        id: 'contrast-1',
        ruleId: 'color-contrast',
        impact: 'serious',
        description: 'Ensures contrast meets WCAG 2 AA thresholds',
        help: 'Elements must meet minimum color contrast ratio',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast',
        selector: 'h4',
        html: '<h4>Live Cluster Metrics</h4>',
      },
      {
        id: 'alt-1',
        ruleId: 'image-alt',
        impact: 'critical',
        description: 'Images must have alternate text',
        help: 'All img elements require an alt attribute',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/image-alt',
        selector: 'img',
        html: '<img src="icon.svg">',
      },
    ],
    visualDiffs: {
      'root_desktop_dark_1440x900.png': {
        passed: true,
        diffPixels: 0,
        totalPixels: 1440 * 900,
        diffPercentage: 0,
        diffImageDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        regionGroups: [],
        threshold: 0.2,
      },
    },
    aiCritiques: [
      {
        id: 'crit-1',
        heuristic: 'Recognition Rather than Recall',
        severity: 'high',
        title: 'Provide persistent cues',
        observation: 'Key metrics disappear on scroll.',
        recommendation: 'Pin top summary row.',
      },
    ],
  };

  it('restores the saved theme and toggles its pressed state and preference', () => {
    const report = new JSDOM(generateSelfContainedHtmlReport(sampleRun), {
      url: 'https://report.example/',
      runScripts: 'dangerously',
      beforeParse(window) { window.localStorage.setItem('loupe-report-theme', 'dark'); },
    });
    try {
      const { document, localStorage } = report.window;
      const button = document.getElementById('theme-toggle')!;
      expect(document.documentElement.dataset.theme).toBe('dark');
      expect(button.getAttribute('aria-pressed')).toBe('true');
      button.click();
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(button.getAttribute('aria-pressed')).toBe('false');
      expect(localStorage.getItem('loupe-report-theme')).toBe('light');
    } finally {
      report.window.close();
    }
  });

  it('keeps the theme control functional when offline storage is unavailable', () => {
    const report = new JSDOM(generateSelfContainedHtmlReport(sampleRun), {
      url: 'file:///loupe/report.html',
      runScripts: 'dangerously',
    });
    try {
      const { document } = report.window;
      const button = document.getElementById('theme-toggle')!;
      button.click();
      expect(document.documentElement.dataset.theme).toBe('dark');
      expect(button.getAttribute('aria-pressed')).toBe('true');
    } finally {
      report.window.close();
    }
  });

  it('produces completely offline-capable HTML with no external script or style requests', () => {
    const html = generateSelfContainedHtmlReport(sampleRun);

    // Verify zero external network references
    expect(html).not.toMatch(/<script\s+src=/i);
    expect(html).not.toMatch(/<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["']http/i);
    expect(html).not.toContain('https://cdn.');
    expect(html).not.toContain('https://unpkg.com');

    // Verify styles are strictly inlined
    expect(html).toContain('<style>');
    expect(html).toContain('</style>');
  });

  it('embeds all matrix screenshots inline as data URIs', () => {
    const html = generateSelfContainedHtmlReport(sampleRun);

    for (const capture of sampleRun.captures) {
      expect(html).toContain(capture.deterministicName);
      expect(html).toContain(capture.dataUrl);
    }
  });

  it('includes interactive client-side search and severity filter controls', () => {
    const html = generateSelfContainedHtmlReport(sampleRun);

    expect(html).toContain('id="report-search"');
    expect(html).toContain('data-filter="all"');
    expect(html).toContain('data-filter="critical"');
    expect(html).toContain('data-filter="serious"');
    expect(html).toContain('data-filter="moderate"');
    expect(html).toContain('data-filter="minor"');
    expect(html).toContain('class="finding-card"');
    expect(html).toContain('data-impact="critical"');
    expect(html).toContain('data-impact="serious"');
    expect(html).toContain('function updateVisibility()');
  });

  it('embeds interactive split-wipe diff slider with keyboard-accessible slider controls', () => {
    const html = generateSelfContainedHtmlReport(sampleRun);

    expect(html).toContain('class="split-wipe-container"');
    expect(html).toContain('class="split-wipe-overlay"');
    expect(html).toContain('class="split-wipe-divider"');
    expect(html).toContain('role="slider"');
    expect(html).toContain('aria-valuenow="50"');
    expect(html).toContain('Interactive Split-Wipe Slider Controller');
  });
});
