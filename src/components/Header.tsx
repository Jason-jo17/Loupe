import React, { useState } from 'react';
import { Search, Play, Sparkles, Moon, Sun, Settings, HelpCircle, AlertCircle } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { useSettingsStore } from '../store/settingsStore';

export const Header: React.FC = () => {
  const {
    targetUrl,
    setTargetUrl,
    runAudit,
    runDemoAudit,
    activeRun,
    setShortcutsOpen,
    setSettingsOpen,
    isSimulatingVisualShift,
    toggleSimulateVisualShift,
  } = useAuditStore();

  const { theme, setTheme } = useSettingsStore();
  const [urlError, setUrlError] = useState<string | null>(null);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTargetUrl(val);
    if (!val) {
      setUrlError('URL cannot be empty');
    } else {
      try {
        new URL(val);
        setUrlError(null);
      } catch {
        setUrlError('Please enter a valid URL (e.g. http://localhost:5173)');
      }
    }
  };

  const isRunning = activeRun?.status === 'running';

  return (
    <header className="border-b border-surface-border bg-surface px-6 py-4 shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm ring-1 ring-black/10">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-lg">Loupe</span>
              <span className="rounded bg-brand-50 px-1.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-700/20 dark:text-brand-300">
                STUDIO v0.1
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Local-first web & a11y audit</p>
          </div>
        </div>

        {/* Target input & Run button */}
        <div className="flex flex-1 max-w-2xl items-center gap-2">
          <div className="relative flex-1">
            <label htmlFor="target-url-input" className="sr-only">Target URL to audit</label>
            <input
              id="target-url-input"
              type="text"
              value={targetUrl}
              onChange={handleUrlChange}
              placeholder="Enter URL to audit (e.g. http://localhost:3000)..."
              className={`w-full rounded-lg border bg-surface-sunken px-4 py-2 text-sm text-zinc-900 transition-colors placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 ${
                urlError ? 'border-red-500 focus:border-red-500' : 'border-surface-border'
              }`}
              aria-invalid={!!urlError}
              aria-describedby={urlError ? "url-error-msg" : undefined}
            />
            {urlError && (
              <div id="url-error-msg" className="absolute -bottom-5 left-1 flex items-center gap-1 text-[11px] text-red-500" role="alert">
                <AlertCircle className="h-3 w-3" />
                {urlError}
              </div>
            )}
          </div>

          <button
            onClick={() => runAudit()}
            disabled={isRunning || !!urlError}
            className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-700 disabled:opacity-50"
            aria-label="Run automated audit against target URL"
          >
            <Play className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Auditing...' : 'Run Audit'}</span>
          </button>

          <button
            onClick={() => runDemoAudit()}
            disabled={isRunning}
            className="flex items-center gap-2 rounded-lg border border-brand-500/30 bg-brand-50/50 px-4 py-2 text-sm font-semibold text-brand-700 transition-all hover:bg-brand-100 dark:bg-brand-700/10 dark:text-brand-300 dark:hover:bg-brand-700/20"
            title="Run one-click demo audit on bundled sample page with seeded WCAG 2.2 AA issues"
          >
            <Sparkles className="h-4 w-4 text-brand-600" />
            <span className="hidden sm:inline">Demo Audit</span>
          </button>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2">
          {/* Visual Shift Toggle for Regression Testing */}
          <button
            onClick={toggleSimulateVisualShift}
            className={`hidden md:flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-all ${
              isSimulatingVisualShift
                ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                : 'border-surface-border text-zinc-600 hover:bg-surface-sunken dark:text-zinc-300'
            }`}
            title="Toggle deliberate visual change in sample site to test pixel diff gate"
          >
            <span className={`h-2 w-2 rounded-full ${isSimulatingVisualShift ? 'bg-red-500 animate-pulse' : 'bg-zinc-400'}`} />
            {isSimulatingVisualShift ? 'Visual Shift: ON' : 'Visual Shift: OFF'}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-lg p-2 text-zinc-500 hover:bg-surface-sunken dark:text-zinc-400"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Settings */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-surface-sunken dark:text-zinc-400"
            aria-label="Settings (BYOK API Keys & Gates)"
          >
            <Settings className="h-5 w-5" />
          </button>

          {/* Keyboard Shortcuts */}
          <button
            onClick={() => setShortcutsOpen(true)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-surface-sunken dark:text-zinc-400"
            aria-label="Keyboard Shortcuts (? or Ctrl+/)"
          >
            <HelpCircle className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
