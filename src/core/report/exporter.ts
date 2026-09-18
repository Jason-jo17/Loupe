import { AuditRun } from '../types';

export function generateStableJsonReport(run: AuditRun): string {
  const schema = {
    $schema: 'https://loupe.studio/schemas/v1/audit-report.json',
    generator: 'Loupe v0.1.0',
    generatedAt: new Date().toISOString(),
    target: {
      url: run.targetUrl,
      routes: run.routes,
      activeRoute: run.activeRoute,
    },
    summary: {
      totalCaptures: run.captures.length,
      totalFindings: run.findings.length,
      criticalFindings: run.findings.filter((f) => f.impact === 'critical').length,
      seriousFindings: run.findings.filter((f) => f.impact === 'serious').length,
      moderateFindings: run.findings.filter((f) => f.impact === 'moderate').length,
      minorFindings: run.findings.filter((f) => f.impact === 'minor').length,
      visualDiffPass: Object.values(run.visualDiffs).every((d) => d.passed),
      heuristicCritiquesCount: run.aiCritiques.length,
    },
    findings: run.findings.map((f) => ({
      id: f.id,
      ruleId: f.ruleId,
      impact: f.impact,
      description: f.description,
      help: f.help,
      helpUrl: f.helpUrl,
      selector: f.selector,
      html: f.html,
      boundingBox: f.boundingBox,
    })),
    visualDiffs: Object.entries(run.visualDiffs).map(([name, diff]) => ({
      name,
      diffPercentage: diff.diffPercentage,
      diffPixels: diff.diffPixels,
      totalPixels: diff.totalPixels,
      passed: diff.passed,
      threshold: diff.threshold,
      regionsCount: diff.regionGroups.length,
    })),
    heuristicCritiques: run.aiCritiques.map((c) => ({
      id: c.id,
      heuristic: c.heuristic,
      severity: c.severity,
      title: c.title,
      observation: c.observation,
      recommendation: c.recommendation,
    })),
    captures: run.captures.map((c) => ({
      id: c.id,
      deterministicName: c.deterministicName,
      viewport: c.viewport,
      theme: c.theme,
      timestamp: c.timestamp,
      // Omit heavy dataUrl in JSON metadata or include if specifically requested
    })),
  };

  return JSON.stringify(schema, null, 2);
}

export function generateSelfContainedHtmlReport(run: AuditRun): string {
  const jsonSummary = generateStableJsonReport(run);
  const data = JSON.parse(jsonSummary);

  const findingsListHtml = run.findings.length === 0 
    ? `<div style="padding: 24px; text-align: center; color: #10b981; font-weight: bold; background: #ecfdf5; border-radius: 8px;">
        ✓ Zero accessibility violations detected! WCAG 2.2 AA compliant.
       </div>`
    : run.findings.map((f) => `
      <div class="finding-card" data-impact="${f.impact}" style="border: 1px solid #e4e4e7; border-radius: 8px; padding: 16px; margin-bottom: 12px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <div>
            <span style="display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; text-transform: uppercase; ${getImpactBadgeStyle(f.impact)}">${f.impact}</span>
            <strong style="margin-left: 8px; font-family: monospace;">${escapeHtml(f.ruleId)}</strong>
          </div>
          <a href="${f.helpUrl}" target="_blank" rel="noopener noreferrer" style="color: #0284c7; font-size: 12px; text-decoration: underline;">Rule Docs ↗</a>
        </div>
        <p class="finding-desc" style="margin: 4px 0 8px 0; font-size: 14px; color: #18181b;">${escapeHtml(f.description)}</p>
        <code style="display: block; background: #f4f4f5; padding: 8px; border-radius: 4px; font-size: 12px; overflow-x: auto; color: #09090b;">${escapeHtml(f.html)}</code>
        <div class="finding-sel" style="margin-top: 6px; font-size: 12px; color: #71717a;">Selector: <code style="color: #0d9488;">${escapeHtml(f.selector)}</code></div>
      </div>
    `).join('');

  const critiquesListHtml = run.aiCritiques.length === 0
    ? `<div style="padding: 16px; color: #71717a; font-style: italic;">No BYOK AI critique run or key omitted.</div>`
    : run.aiCritiques.map((c) => `
      <div style="border: 1px solid #e4e4e7; border-radius: 8px; padding: 16px; margin-bottom: 12px; background: #fafafa;">
        <div style="font-size: 12px; font-weight: 600; color: #0f766e; text-transform: uppercase; margin-bottom: 4px;">${escapeHtml(c.heuristic)}</div>
        <h4 style="margin: 0 0 8px 0; font-size: 15px;">${escapeHtml(c.title)}</h4>
        <p style="margin: 0 0 8px 0; font-size: 13px; color: #3f3f46;"><strong>Observation:</strong> ${escapeHtml(c.observation)}</p>
        <p style="margin: 0; font-size: 13px; color: #047857;"><strong>Fix:</strong> ${escapeHtml(c.recommendation)}</p>
      </div>
    `).join('');

  const capturesGalleryHtml = run.captures.map((c) => `
    <div style="border: 1px solid #e4e4e7; border-radius: 8px; overflow: hidden; background: #ffffff;">
      <div style="padding: 8px 12px; background: #f4f4f5; font-size: 12px; font-weight: 600; border-bottom: 1px solid #e4e4e7; display: flex; justify-content: space-between;">
        <span>${escapeHtml(c.viewport.name)} (${c.viewport.width}×${c.viewport.height})</span>
        <span style="text-transform: capitalize; color: #71717a;">${c.theme}</span>
      </div>
      <img src="${c.dataUrl}" alt="${escapeHtml(c.deterministicName)}" style="width: 100%; height: auto; display: block; max-height: 400px; object-fit: contain; background: #000;" />
      <div style="padding: 6px 12px; font-size: 10px; font-family: monospace; color: #71717a;">${escapeHtml(c.deterministicName)}</div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Loupe Audit Report — ${escapeHtml(run.targetUrl)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; line-height: 1.5; }
    .container { max-width: 1200px; margin: 0 auto; }
    .header { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 24px; }
    .stats { display: flex; gap: 16px; flex-wrap: wrap; margin-top: 16px; }
    .stat-pill { background: #f1f5f9; padding: 12px 18px; border-radius: 8px; flex: 1; min-width: 140px; text-align: center; }
    .stat-val { font-size: 24px; font-weight: bold; color: #0d9488; }
    .stat-lbl { font-size: 12px; color: #64748b; margin-top: 4px; }
    .section { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 24px; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
    h2 { margin-top: 0; border-bottom: 2px solid #f1f5f9; padding-bottom: 12px; font-size: 18px; }
    .filter-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; align-items: center; }
    .filter-btn { border: 1px solid #cbd5e1; background: #ffffff; padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s ease; }
    .filter-btn.active { background: #0f766e; color: #ffffff; border-color: #0f766e; }
    .search-box { flex: 1; min-width: 220px; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 6px; font-size: 13px; outline: none; }
    .search-box:focus { border-color: #0f766e; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1 style="margin: 0 0 4px 0; font-size: 24px; color: #0f766e;">Loupe Audit Report</h1>
          <div style="font-size: 14px; color: #64748b;">Target: <a href="${escapeHtml(run.targetUrl)}" style="color: #0284c7;">${escapeHtml(run.targetUrl)}</a></div>
        </div>
        <div style="text-align: right; font-size: 12px; color: #64748b;">
          Generated: ${new Date().toLocaleString()}<br>
          Loupe v0.1.0 Offline Standalone Report
        </div>
      </div>

      <div class="stats">
        <div class="stat-pill">
          <div class="stat-val">${data.summary.totalFindings}</div>
          <div class="stat-lbl">a11y Violations</div>
        </div>
        <div class="stat-pill">
          <div class="stat-val" style="color: ${data.summary.criticalFindings > 0 ? '#ef4444' : '#10b981'};">${data.summary.criticalFindings}</div>
          <div class="stat-lbl">Critical a11y</div>
        </div>
        <div class="stat-pill">
          <div class="stat-val">${data.summary.totalCaptures}</div>
          <div class="stat-lbl">Matrix Screenshots</div>
        </div>
        <div class="stat-pill">
          <div class="stat-val" style="color: ${data.summary.visualDiffPass ? '#10b981' : '#f97316'};">${data.summary.visualDiffPass ? 'PASS' : 'FAIL'}</div>
          <div class="stat-lbl">Visual Diff Gate</div>
        </div>
      </div>
    </div>

    <div class="section">
      <h2>Automated Accessibility Checks (axe-core WCAG 2.2 AA)</h2>
      
      <div class="filter-bar">
        <input type="text" id="report-search" class="search-box" placeholder="Filter findings by rule, selector, or keyword..." />
        <button class="filter-btn active" data-filter="all">All (${data.summary.totalFindings})</button>
        <button class="filter-btn" data-filter="critical">Critical (${data.summary.criticalFindings})</button>
        <button class="filter-btn" data-filter="serious">Serious (${data.summary.seriousFindings})</button>
        <button class="filter-btn" data-filter="moderate">Moderate (${data.summary.moderateFindings})</button>
        <button class="filter-btn" data-filter="minor">Minor (${data.summary.minorFindings})</button>
      </div>

      <div id="findings-container">
        ${findingsListHtml}
      </div>
    </div>

    <div class="section">
      <h2>BYOK Heuristic UX Critiques</h2>
      ${critiquesListHtml}
    </div>

    <div class="section">
      <h2>Visual Regression &amp; Split-Wipe Diff</h2>
      ${generateVisualDiffSectionHtml(run)}
    </div>

    <div class="section">
      <h2>Multi-Viewport &amp; Theme Capture Matrix (Inline Screenshots)</h2>
      <div class="gallery">
        ${capturesGalleryHtml}
      </div>
    </div>
  </div>

  <script>
    (function() {
      var currentFilter = 'all';
      var currentQuery = '';
      var buttons = document.querySelectorAll('.filter-btn');
      var searchInput = document.getElementById('report-search');
      var cards = document.querySelectorAll('.finding-card');

      function updateVisibility() {
        cards.forEach(function(card) {
          var impact = card.getAttribute('data-impact');
          var text = card.textContent.toLowerCase();
          var matchesFilter = (currentFilter === 'all' || impact === currentFilter);
          var matchesSearch = (!currentQuery || text.indexOf(currentQuery) !== -1);
          card.style.display = (matchesFilter && matchesSearch) ? 'block' : 'none';
        });
      }

      buttons.forEach(function(btn) {
        btn.addEventListener('click', function() {
          buttons.forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          currentFilter = btn.getAttribute('data-filter');
          updateVisibility();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function(e) {
          currentQuery = e.target.value.toLowerCase().trim();
          updateVisibility();
        });
      }

      // Interactive Split-Wipe Slider Controller
      document.querySelectorAll('.split-wipe-container').forEach(function(container) {
        var overlay = container.querySelector('.split-wipe-overlay');
        var divider = container.querySelector('.split-wipe-divider');
        var isDragging = false;

        function setPos(pct) {
          pct = Math.max(0, Math.min(100, pct));
          if (overlay) overlay.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
          if (divider) {
            divider.style.left = pct + '%';
            divider.setAttribute('aria-valuenow', Math.round(pct));
          }
        }

        function handlePointer(e) {
          var rect = container.getBoundingClientRect();
          var clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
          var x = clientX - rect.left;
          setPos((x / rect.width) * 100);
        }

        if (divider) {
          divider.addEventListener('pointerdown', function(e) {
            isDragging = true;
            if (divider.setPointerCapture) divider.setPointerCapture(e.pointerId);
          });

          window.addEventListener('pointermove', function(e) {
            if (isDragging) handlePointer(e);
          });

          window.addEventListener('pointerup', function() {
            isDragging = false;
          });

          divider.addEventListener('keydown', function(e) {
            var cur = parseInt(divider.getAttribute('aria-valuenow') || '50', 10);
            if (e.key === 'ArrowLeft') { setPos(cur - 5); e.preventDefault(); }
            else if (e.key === 'ArrowRight') { setPos(cur + 5); e.preventDefault(); }
            else if (e.key === 'Home') { setPos(0); e.preventDefault(); }
            else if (e.key === 'End') { setPos(100); e.preventDefault(); }
          });
        }
      });
    })();
  </script>
</body>
</html>`;
}

function generateVisualDiffSectionHtml(run: AuditRun): string {
  const diffEntries = Object.entries(run.visualDiffs);
  if (diffEntries.length === 0) {
    return `<div style="padding: 16px; color: #64748b; font-style: italic;">No visual diffs computed for this run or run set initial baseline.</div>`;
  }

  return diffEntries.map(([name, diff]) => {
    const currentCapture = run.captures.find(c => c.deterministicName === diff.currentName || c.id === diff.currentName);
    const imgSrc = currentCapture?.dataUrl || diff.diffImageDataUrl || '';
    const baselineSrc = diff.diffImageDataUrl || imgSrc;

    return `
      <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px; margin-bottom: 20px; background: #fafafa;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div>
            <strong style="font-size: 15px; font-family: monospace;">${escapeHtml(name)}</strong>
            <span style="margin-left: 10px; font-size: 12px; padding: 3px 8px; border-radius: 4px; font-weight: bold; ${diff.passed ? 'background: #dcfce7; color: #166534;' : 'background: #fee2e2; color: #991b1b;'}">
              ${diff.passed ? 'PASSED' : 'GATE FAILED'} (${diff.diffPercentage.toFixed(2)}% diff / threshold: ${diff.threshold.toFixed(2)}%)
            </span>
          </div>
          <div style="font-size: 12px; color: #64748b;">
            Diff Pixels: <strong>${diff.diffPixels.toLocaleString()}</strong> / Total: ${diff.totalPixels.toLocaleString()}
          </div>
        </div>

        <!-- Interactive Split-Wipe Slider -->
        <div class="split-wipe-container" style="position: relative; overflow: hidden; border-radius: 8px; border: 1px solid #cbd5e1; user-select: none; max-width: 800px; margin: 0 auto; background: #000;">
          <img src="${baselineSrc}" style="display: block; width: 100%; height: auto; max-height: 450px; object-fit: contain;" alt="Baseline" />
          <div class="split-wipe-overlay" style="position: absolute; inset: 0; overflow: hidden; clip-path: inset(0 50% 0 0);">
            <img src="${imgSrc}" style="display: block; width: 100%; height: auto; max-height: 450px; object-fit: contain;" alt="Current" />
          </div>
          <div class="split-wipe-divider" role="slider" tabindex="0" aria-label="Split wipe position" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100" style="position: absolute; top: 0; bottom: 0; left: 50%; width: 4px; background: #0d9488; cursor: ew-resize; transform: translateX(-50%);">
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 28px; height: 28px; background: #0f766e; border: 2px solid #ffffff; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #ffffff; font-size: 12px; box-shadow: 0 2px 6px rgba(0,0,0,0.3); pointer-events: none;">⬌</div>
          </div>
          <div style="position: absolute; bottom: 8px; left: 8px; background: rgba(0,0,0,0.75); color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 11px;">Current (${imgSrc ? 'Captured' : 'Diff'})</div>
          <div style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.75); color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 11px;">Baseline</div>
        </div>
      </div>
    `;
  }).join('');
}

function getImpactBadgeStyle(impact: string): string {
  switch (impact) {
    case 'critical':
      return 'background: #fee2e2; color: #991b1b;';
    case 'serious':
      return 'background: #ffedd5; color: #9a3412;';
    case 'moderate':
      return 'background: #fef9c3; color: #854d0e;';
    default:
      return 'background: #e0f2fe; color: #075985;';
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

