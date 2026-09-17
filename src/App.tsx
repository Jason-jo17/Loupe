import React, { useEffect } from 'react';
import { Header } from './components/Header';
import { CaptureMatrix } from './components/CaptureMatrix';
import { AxeFindings } from './components/AxeFindings';
import { VisualDiff } from './components/VisualDiff';
import { AiCritique } from './components/AiCritique';
import { ReportModal } from './components/ReportModal';
import { CommandPalette } from './components/CommandPalette';
import { ShortcutsModal } from './components/ShortcutsModal';
import { SettingsModal } from './components/SettingsModal';
import { RegionInspectorModal } from './components/RegionInspectorModal';
import { HistoryModal } from './components/HistoryModal';
import { RouteManagerModal } from './components/RouteManagerModal';
import { useAuditStore } from './store/auditStore';
import { useSettingsStore } from './store/settingsStore';
import {
  Monitor,
  ShieldAlert,
  Layers,
  Sparkles,
  FileText,
  AlertCircle,
  Play,
  CheckCircle2,
} from 'lucide-react';

export const App: React.FC = () => {
  const { activeRun, activeTab, setActiveTab, runDemoAudit, dogfoodResult } = useAuditStore();
  const { theme } = useSettingsStore();

  useEffect(() => {
    // Sync dark class on root document
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const isRunning = activeRun?.status === 'running';
  const hasDiffViolation = activeRun
    ? Object.values(activeRun.visualDiffs).some((d) => !d.passed)
    : false;

  return (
    <div className="flex min-h-screen flex-col bg-background text-zinc-900 dark:text-zinc-100">
      {/* Header */}
      <Header />

      {/* Main Container */}
      <main className="mx-auto flex-1 w-full max-w-7xl p-6">
        {/* Dogfood Self-Audit Certification Banner */}
        {dogfoodResult && (
          <div
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border p-4 ${
              dogfoodResult.passed
                ? 'border-emerald-500/30 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-amber-500/30 bg-amber-50/70 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200'
            }`}
            role="status"
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                dogfoodResult.passed ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
              }`}>
                {dogfoodResult.passed ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
              </div>
              <div>
                <h3 className="font-bold text-sm">
                  {dogfoodResult.passed
                    ? 'Loupe Self-Audit Passed: Certified WCAG 2.2 Level AA'
                    : `Loupe Self-Audit: ${dogfoodResult.violationsCount} Issues Identified`}
                </h3>
                <p className="text-xs opacity-90">
                  {dogfoodResult.passed
                    ? 'Loupe dogfooded its own interface DOM with axe-core. Zero automated accessibility violations found.'
                    : `Axe-core identified: ${dogfoodResult.violations.map((v) => `${v.ruleId} on ${v.selector}`).slice(0, 4).join(' • ')}`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {activeRun?.status === 'failed' && activeRun.error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-50/80 p-4 text-red-900 dark:bg-red-950/40 dark:text-red-200" role="alert">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm">Audit Execution Failed</h3>
              <p className="mt-1 text-xs">{activeRun.error}</p>
            </div>
          </div>
        )}

        {/* Running Skeleton Loader / Progress State */}
        {isRunning && (
          <div className="mb-6 rounded-xl border border-brand-500/30 bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 rounded-full border-2 border-brand-600 border-t-transparent animate-spin" />
              <div className="text-sm font-semibold text-brand-700 dark:text-brand-300">
                {activeRun?.statusMessage || 'Processing audit pipeline...'}
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div className="h-3 w-3/4 rounded skeleton" />
              <div className="h-3 w-1/2 rounded skeleton" />
            </div>
          </div>
        )}

        {/* Empty State / Welcome Screen */}
        {!activeRun && (
          <div className="my-8 flex flex-col items-center justify-center rounded-2xl border border-surface-border bg-surface p-12 text-center shadow-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-700 dark:text-teal-400">
              <Monitor className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Welcome to Loupe Desktop Studio</h2>
            <p className="mt-2 max-w-lg text-sm text-zinc-700 dark:text-zinc-200">
              Audit local web apps without telemetry. Loupe drives headless browsers, captures multi-viewport matrices, verifies WCAG 2.2 AA accessibility, diffs visual regressions, and critiques UX heuristics.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => runDemoAudit()}
                className="flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-teal-800 hover:shadow-lg"
              >
                <Play className="h-4 w-4" />
                Run One-Click Demo Audit
              </button>
            </div>

            <div className="mt-12 grid max-w-3xl grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="rounded-xl border border-surface-border bg-surface-sunken p-4">
                <div className="text-teal-800 dark:text-teal-300 font-bold text-xs uppercase tracking-wider mb-1">Matrix Capture</div>
                <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">3 Viewports × 2 Themes</div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-200">Mobile, Tablet, and Desktop across Light and Dark color schemes.</p>
              </div>

              <div className="rounded-xl border border-surface-border bg-surface-sunken p-4">
                <div className="text-teal-800 dark:text-teal-300 font-bold text-xs uppercase tracking-wider mb-1">Accessibility</div>
                <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">axe-core WCAG 2.2 AA</div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-200">Rule IDs, severity tags, exact selectors, and fix suggestions.</p>
              </div>

              <div className="rounded-xl border border-surface-border bg-surface-sunken p-4">
                <div className="text-teal-800 dark:text-teal-300 font-bold text-xs uppercase tracking-wider mb-1">Regression</div>
                <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">Pixel + Region Diffs</div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-200">odiff-style bounding box clustering with configurable threshold gates.</p>
              </div>
            </div>
          </div>
        )}

        {/* Results View */}
        {activeRun && (
          <div className="space-y-6">
            {/* Tab Navigation */}
            <div className="flex overflow-x-auto gap-2 border-b border-surface-border pb-1" role="tablist">
              <TabButton
                active={activeTab === 'matrix'}
                onClick={() => setActiveTab('matrix')}
                icon={<Monitor className="h-4 w-4" />}
                label="Capture Matrix"
                badge={activeRun.captures.length > 0 ? `${activeRun.captures.length}` : undefined}
              />
              <TabButton
                active={activeTab === 'a11y'}
                onClick={() => setActiveTab('a11y')}
                icon={<ShieldAlert className="h-4 w-4" />}
                label="Accessibility (axe)"
                badge={activeRun.findings.length > 0 ? `${activeRun.findings.length}` : '0'}
                badgeColor={activeRun.findings.length > 0 ? 'bg-amber-800 text-white' : 'bg-emerald-700 text-white'}
              />
              <TabButton
                active={activeTab === 'diff'}
                onClick={() => setActiveTab('diff')}
                icon={<Layers className="h-4 w-4" />}
                label="Visual Regression"
                badge={hasDiffViolation ? 'FAIL' : 'PASS'}
                badgeColor={hasDiffViolation ? 'bg-red-700 text-white' : 'bg-emerald-700 text-white'}
              />
              <TabButton
                active={activeTab === 'critique'}
                onClick={() => setActiveTab('critique')}
                icon={<Sparkles className="h-4 w-4" />}
                label="AI Heuristics"
                badge={activeRun.aiCritiques.length > 0 ? `${activeRun.aiCritiques.length}` : undefined}
              />
              <TabButton
                active={activeTab === 'report'}
                onClick={() => setActiveTab('report')}
                icon={<FileText className="h-4 w-4" />}
                label="Export Report"
              />
            </div>

            {/* Active Tab Component */}
            <div className="transition-opacity duration-200">
              {activeTab === 'matrix' && <CaptureMatrix />}
              {activeTab === 'a11y' && <AxeFindings />}
              {activeTab === 'diff' && <VisualDiff />}
              {activeTab === 'critique' && <AiCritique />}
              {activeTab === 'report' && <ReportModal />}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-surface-border bg-surface px-6 py-4 text-center text-xs text-zinc-600 dark:text-zinc-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span>Loupe Studio • Local-first, Privacy-first, Zero Telemetry • Dual-licensed MIT/Apache-2.0</span>
          <div className="flex items-center gap-3">
            <kbd className="rounded bg-surface-sunken px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:text-zinc-300 border border-surface-border">
              Cmd/Ctrl + K
            </kbd>
            <span>Command Palette</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <CommandPalette />
      <ShortcutsModal />
      <SettingsModal />
      <RegionInspectorModal />
      <HistoryModal />
      <RouteManagerModal />
    </div>
  );
};

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: string;
  badgeColor?: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label, badge, badgeColor }) => (
  <button
    role="tab"
    aria-selected={active}
    onClick={onClick}
    className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-xs font-bold transition-all ${
      active
        ? 'border-teal-700 text-teal-800 dark:border-teal-400 dark:text-teal-300'
        : 'border-transparent text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-100'
    }`}
  >
    {icon}
    <span>{label}</span>
    {badge && (
      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeColor || 'bg-surface-sunken text-zinc-800 dark:text-zinc-200 border border-surface-border'}`}>
        {badge}
      </span>
    )}
  </button>
);
