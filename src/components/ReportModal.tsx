import React, { useState } from 'react';
import { Download, FileCode, Check, Copy, FileText } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { generateSelfContainedHtmlReport, generateStableJsonReport } from '../core/report/exporter';

export const ReportModal: React.FC = () => {
  const { activeRun } = useAuditStore();
  const [copied, setCopied] = useState(false);

  if (!activeRun) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-surface-border p-8 text-center">
        <FileText className="mb-3 h-10 w-10 text-zinc-400" />
        <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">No Active Audit Report</h3>
        <p className="mt-1 text-sm text-zinc-500">Run an audit to generate exportable reports.</p>
      </div>
    );
  }

  const handleDownloadHtml = () => {
    const html = generateSelfContainedHtmlReport(activeRun);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loupe-audit-report-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const json = generateStableJsonReport(activeRun);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loupe-audit-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    const json = generateStableJsonReport(activeRun);
    navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-surface-border bg-surface p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-surface-border pb-6">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Export Audit Artifacts</h2>
            <p className="text-xs text-zinc-500">
              Self-contained offline HTML with all screenshots embedded, and schema-stable JSON for CI/CD ingestion.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDownloadHtml}
              className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
            >
              <Download className="h-4 w-4" />
              Download Offline HTML
            </button>

            <button
              onClick={handleDownloadJson}
              className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface px-4 py-2 text-xs font-bold text-zinc-800 hover:bg-surface-sunken dark:text-zinc-200"
            >
              <FileCode className="h-4 w-4" />
              Download JSON
            </button>

            <button
              onClick={handleCopyJson}
              className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-surface-sunken dark:text-zinc-400"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy JSON'}
            </button>
          </div>
        </div>

        {/* Preview Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="rounded-lg bg-surface-sunken p-4">
            <div className="text-2xl font-bold text-brand-600">{activeRun.findings.length}</div>
            <div className="text-xs text-zinc-500">Accessibility Findings</div>
          </div>
          <div className="rounded-lg bg-surface-sunken p-4">
            <div className="text-2xl font-bold text-emerald-600">{activeRun.captures.length}</div>
            <div className="text-xs text-zinc-500">Matrix Screenshots</div>
          </div>
          <div className="rounded-lg bg-surface-sunken p-4">
            <div className="text-2xl font-bold text-amber-600">{activeRun.aiCritiques.length}</div>
            <div className="text-xs text-zinc-500">Heuristic Critiques</div>
          </div>
          <div className="rounded-lg bg-surface-sunken p-4">
            <div className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">
              {Object.values(activeRun.visualDiffs).filter((d) => !d.passed).length}
            </div>
            <div className="text-xs text-zinc-500">Diff Gate Violations</div>
          </div>
        </div>

        {/* JSON Schema Preview */}
        <div className="mt-6">
          <h3 className="mb-2 text-xs font-bold text-zinc-500 uppercase tracking-wider">Report Schema Preview</h3>
          <pre className="max-h-96 overflow-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-300">
            {generateStableJsonReport(activeRun)}
          </pre>
        </div>
      </div>
    </div>
  );
};
