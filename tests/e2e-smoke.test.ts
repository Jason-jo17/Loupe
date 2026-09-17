import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { clusterDiffPixelsToRegions } from '../src/core/diff/engine';
import { getSimulatedCritique } from '../src/core/ai/adapters';
import { generateStableJsonReport, generateSelfContainedHtmlReport } from '../src/core/report/exporter';
import { AuditRun } from '../src/core/types';

describe('End-to-End Audit Lifecycle Smoke Test', () => {
  const samplePath = path.resolve(process.cwd(), 'sample-site', 'index.html');
  const sampleHtml = fs.readFileSync(samplePath, 'utf8');

  it('loads bundled sample target HTML containing intentional WCAG issues', () => {
    expect(sampleHtml).toContain('Acme Analytics Studio');
    expect(sampleHtml).toContain('Live Cluster Metrics');
    expect(sampleHtml).toContain('<img src="data:image/svg+xml'); // Seeded missing alt
    expect(sampleHtml).toContain('<a href="#details" style="color: #0284c7; text-decoration: underline;">Click here</a>'); // Seeded ambiguous link
  });

  it('clusters pixel diff buffers into odiff-style bounding box regions', () => {
    const width = 100;
    const height = 100;
    const diffBuffer = new Uint8ClampedArray(width * height * 4);

    // Case 1: Empty diff buffer -> 0 regions
    const emptyRegions = clusterDiffPixelsToRegions(diffBuffer, width, height, 24);
    expect(emptyRegions.length).toBe(0);

    // Case 2: Mark a cluster of diff pixels in top-left (x: 10..20, y: 10..20)
    for (let y = 10; y <= 20; y++) {
      for (let x = 10; x <= 20; x++) {
        const idx = (y * width + x) * 4;
        diffBuffer[idx] = 255; // Red channel
        diffBuffer[idx + 3] = 255; // Alpha
      }
    }

    const clusteredRegions = clusterDiffPixelsToRegions(diffBuffer, width, height, 24);
    expect(clusteredRegions.length).toBe(1);
    expect(clusteredRegions[0].x).toBe(0);
    expect(clusteredRegions[0].y).toBe(0);
    expect(clusteredRegions[0].width).toBe(24);
    expect(clusteredRegions[0].height).toBe(24);
  });

  it('assembles a full multi-viewport matrix run and exports verified JSON and offline HTML reports', () => {
    const dummyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    const auditRun: AuditRun = {
      id: 'e2e-run-001',
      targetUrl: 'http://localhost:5175/sample-site/',
      routes: ['/'],
      activeRoute: '/',
      timestamp: new Date().toISOString(),
      status: 'completed',
      captures: [
        { id: '1', viewport: { id: 'mobile', name: 'Mobile', width: 375, height: 812 }, theme: 'light', deterministicName: 'root_mobile_light_375x812.png', dataUrl: dummyPng },
        { id: '2', viewport: { id: 'mobile', name: 'Mobile', width: 375, height: 812 }, theme: 'dark', deterministicName: 'root_mobile_dark_375x812.png', dataUrl: dummyPng },
        { id: '3', viewport: { id: 'tablet', name: 'Tablet', width: 768, height: 1024 }, theme: 'light', deterministicName: 'root_tablet_light_768x1024.png', dataUrl: dummyPng },
        { id: '4', viewport: { id: 'tablet', name: 'Tablet', width: 768, height: 1024 }, theme: 'dark', deterministicName: 'root_tablet_dark_768x1024.png', dataUrl: dummyPng },
        { id: '5', viewport: { id: 'desktop', name: 'Desktop', width: 1440, height: 900 }, theme: 'light', deterministicName: 'root_desktop_light_1440x900.png', dataUrl: dummyPng },
        { id: '6', viewport: { id: 'desktop', name: 'Desktop', width: 1440, height: 900 }, theme: 'dark', deterministicName: 'root_desktop_dark_1440x900.png', dataUrl: dummyPng },
      ],
      findings: [
        {
          id: 'alt-1',
          ruleId: 'image-alt',
          impact: 'critical',
          description: 'Images must have alt text',
          help: 'Img elements require an alt attribute',
          helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/image-alt',
          selector: 'img',
          html: '<img src="icon.svg">',
        },
      ],
      visualDiffs: {
        'root_desktop_light_1440x900.png': {
          passed: true,
          diffPixels: 0,
          totalPixels: 1440 * 900,
          diffPercentage: 0,
          diffImageDataUrl: dummyPng,
          regionGroups: [],
          threshold: 0.2,
        },
      },
      aiCritiques: getSimulatedCritique(),
    };

    // JSON export validation
    const jsonStr = generateStableJsonReport(auditRun);
    const parsed = JSON.parse(jsonStr);
    expect(parsed.$schema).toBe('https://loupe.studio/schemas/v1/audit-report.json');
    expect(parsed.summary.totalCaptures).toBe(6);
    expect(parsed.summary.criticalFindings).toBe(1);
    expect(parsed.summary.visualDiffPass).toBe(true);

    // HTML export validation
    const htmlStr = generateSelfContainedHtmlReport(auditRun);
    expect(htmlStr).toContain('Loupe Audit Report');
    expect(htmlStr).toContain('root_desktop_light_1440x900.png');
    expect(htmlStr).toContain('data:image/png;base64');
    expect(htmlStr).toContain('data-impact="critical"');
    expect(htmlStr).toContain('id="report-search"');
  });
});
