import React, { useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Crosshair,
  Filter,
} from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { AxeImpact } from '../core/types';

export const AxeFindings: React.FC = () => {
  const { activeRun, selectedFinding, setSelectedFinding } = useAuditStore();
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  if (!activeRun) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-surface-border p-8 text-center">
        <Info className="mb-3 h-10 w-10 text-zinc-400" />
        <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">No a11y Scan Executed</h3>
        <p className="mt-1 text-sm text-zinc-500">Run an audit to scan for WCAG 2.2 AA violations.</p>
      </div>
    );
  }

  const findings = activeRun.findings;

  // Zero-findings green banner
  if (findings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-12 text-center text-emerald-800 dark:text-emerald-200">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold">Zero Violations Detected</h2>
        <p className="mt-2 max-w-md text-sm text-emerald-700 dark:text-emerald-300">
          This route passed all automated axe-core accessibility checks for WCAG 2.2 Level AA!
        </p>
      </div>
    );
  }

  const filteredFindings = findings.filter((f) => {
    const matchSev = severityFilter === 'all' || f.impact === severityFilter;
    const matchQuery =
      searchQuery === '' ||
      f.ruleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.selector.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSev && matchQuery;
  });

  const countByImpact = {
    critical: findings.filter((f) => f.impact === 'critical').length,
    serious: findings.filter((f) => f.impact === 'serious').length,
    moderate: findings.filter((f) => f.impact === 'moderate').length,
    minor: findings.filter((f) => f.impact === 'minor').length,
  };

  const handleCopySelector = (selector: string, id: string) => {
    navigator.clipboard.writeText(selector);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Summary Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-surface-border bg-surface p-4">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            Accessibility Findings ({findings.length} issues)
          </h2>
          <p className="text-xs text-zinc-500">Automated axe-core scan results mapped to WCAG 2.2 AA rules.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Severity Pills */}
          <button
            onClick={() => setSeverityFilter('all')}
            className={`rounded-lg px-2.5 py-1.5 font-medium transition-all ${
              severityFilter === 'all'
                ? 'bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-surface-sunken text-zinc-600 hover:bg-surface-border dark:text-zinc-400'
            }`}
          >
            All ({findings.length})
          </button>

          <button
            onClick={() => setSeverityFilter('critical')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-all ${
              severityFilter === 'critical'
                ? 'bg-red-600 text-white shadow'
                : 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            Critical ({countByImpact.critical})
          </button>

          <button
            onClick={() => setSeverityFilter('serious')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-all ${
              severityFilter === 'serious'
                ? 'bg-orange-600 text-white shadow'
                : 'bg-orange-50 text-orange-700 hover:bg-orange-100 dark:bg-orange-950/40 dark:text-orange-300'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Serious ({countByImpact.serious})
          </button>

          <button
            onClick={() => setSeverityFilter('moderate')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-all ${
              severityFilter === 'moderate'
                ? 'bg-amber-600 text-white shadow'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            Moderate ({countByImpact.moderate})
          </button>

          <button
            onClick={() => setSeverityFilter('minor')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-all ${
              severityFilter === 'minor'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            Minor ({countByImpact.minor})
          </button>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Filter className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter findings by rule, selector, or description..."
          className="w-full rounded-lg border border-surface-border bg-surface px-9 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
        />
      </div>

      {/* Findings List */}
      <div className="space-y-4">
        {filteredFindings.map((finding) => {
          const isSelected = selectedFinding?.id === finding.id;
          return (
            <div
              key={finding.id}
              className={`rounded-xl border bg-surface p-5 transition-all ${
                isSelected
                  ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-md'
                  : 'border-surface-border hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-3">
                <div className="flex items-center gap-2">
                  <ImpactBadge impact={finding.impact} />
                  <code className="rounded bg-surface-sunken px-2 py-0.5 font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {finding.ruleId}
                  </code>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedFinding(isSelected ? null : finding)}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-brand-600 text-white'
                        : 'border border-surface-border text-zinc-600 hover:bg-surface-sunken dark:text-zinc-400'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    {isSelected ? 'Region Highlighted' : 'Locate in Screenshot'}
                  </button>

                  <a
                    href={finding.helpUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-lg border border-surface-border px-2.5 py-1 text-xs font-medium text-zinc-500 hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Documentation <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* Description & Help */}
              <div className="mt-3 space-y-2">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{finding.description}</p>
                <p className="text-xs text-zinc-500">
                  <strong className="text-zinc-700 dark:text-zinc-300">Fix Guidance:</strong> {finding.help}
                </p>
              </div>

              {/* HTML Snippet */}
              <div className="mt-3 rounded-lg bg-surface-sunken p-3">
                <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Failing DOM Element</span>
                  <button
                    onClick={() => handleCopySelector(finding.selector, finding.id)}
                    className="flex items-center gap-1 hover:text-zinc-200"
                  >
                    {copiedId === finding.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === finding.id ? 'Copied' : 'Copy Selector'}</span>
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs text-zinc-800 dark:text-zinc-200">
                  {finding.html}
                </pre>
                <div className="mt-2 text-[11px] text-zinc-500">
                  Selector: <code className="text-brand-600 dark:text-brand-400">{finding.selector}</code>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ImpactBadge: React.FC<{ impact: AxeImpact }> = ({ impact }) => {
  switch (impact) {
    case 'critical':
      return (
        <span className="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300">
          <AlertOctagon className="h-3.5 w-3.5" /> Critical
        </span>
      );
    case 'serious':
      return (
        <span className="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
          <AlertTriangle className="h-3.5 w-3.5" /> Serious
        </span>
      );
    case 'moderate':
      return (
        <span className="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          <Info className="h-3.5 w-3.5" /> Moderate
        </span>
      );
    case 'minor':
    default:
      return (
        <span className="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
          <Info className="h-3.5 w-3.5" /> Minor
        </span>
      );
  }
};
