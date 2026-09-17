import React from 'react';
import { X, ShieldCheck, Key, Settings, Sliders } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { useSettingsStore } from '../store/settingsStore';
import { BYOKProvider } from '../core/types';

export const SettingsModal: React.FC = () => {
  const { settingsOpen, setSettingsOpen } = useAuditStore();
  const {
    byokProvider,
    setByokProvider,
    apiKey,
    setApiKey,
    customEndpoint,
    setCustomEndpoint,
    diffThresholdPercent,
    setDiffThresholdPercent,
  } = useSettingsStore();

  if (!settingsOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-surface-border bg-surface p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-surface-border pb-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-brand-600" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Loupe Studio Settings</h3>
          </div>
          <button
            onClick={() => setSettingsOpen(false)}
            className="rounded p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5 text-sm">
          {/* BYOK Provider */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
              BYOK Vision Provider
            </label>
            <select
              value={byokProvider}
              onChange={(e) => setByokProvider(e.target.value as BYOKProvider)}
              className="w-full rounded-lg border border-surface-border bg-surface-sunken px-3 py-2 text-sm text-zinc-900 focus:outline-none dark:text-zinc-100"
            >
              <option value="gemini">Google Gemini (e.g. gemini-2.0-flash)</option>
              <option value="anthropic">Anthropic Claude (e.g. claude-3-5-sonnet)</option>
              <option value="openai">OpenAI (e.g. gpt-4o)</option>
              <option value="ollama">Ollama (Local / Offline)</option>
              <option value="openai-compatible">OpenAI-Compatible Custom Endpoint</option>
            </select>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1">
              API Key
            </label>
            <div className="relative">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter API key (stored in keychain / session memory)..."
                className="w-full rounded-lg border border-surface-border bg-surface-sunken px-3 py-2 pr-10 text-sm text-zinc-900 focus:outline-none dark:text-zinc-100"
              />
              <Key className="absolute right-3 top-2.5 h-4 w-4 text-zinc-400" />
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Privacy-First: Never saved to disk in plaintext. Strictly redacted in logs and reports.</span>
            </div>
          </div>

          {/* Custom Endpoint */}
          {(byokProvider === 'ollama' || byokProvider === 'openai-compatible') && (
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1">
                Custom Endpoint URL
              </label>
              <input
                type="text"
                value={customEndpoint || ''}
                onChange={(e) => setCustomEndpoint(e.target.value)}
                placeholder="http://localhost:11434/v1"
                className="w-full rounded-lg border border-surface-border bg-surface-sunken px-3 py-2 text-sm text-zinc-900 focus:outline-none dark:text-zinc-100"
              />
            </div>
          )}

          {/* Diff Threshold */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                Visual Regression Diff Threshold Gate
              </label>
              <span className="font-mono text-xs font-bold text-brand-600">{diffThresholdPercent}%</span>
            </div>
            <div className="flex items-center gap-3">
              <Sliders className="h-4 w-4 text-zinc-400" />
              <input
                type="range"
                min="0.01"
                max="2.0"
                step="0.05"
                value={diffThresholdPercent}
                onChange={(e) => setDiffThresholdPercent(parseFloat(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">
              Runs with pixel mismatch percentage exceeding this threshold will trigger a gate failure in the studio and non-zero exit in CI.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setSettingsOpen(false)}
            className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
