import React, { useState } from 'react';
import { Monitor, Tablet, Smartphone, Sun, Moon, ExternalLink, Download } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { CaptureItem } from '../core/types';

export const CaptureMatrix: React.FC = () => {
  const { activeRun } = useAuditStore();
  const [selectedViewport, setSelectedViewport] = useState<string>('all');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [previewItem, setPreviewItem] = useState<CaptureItem | null>(null);

  if (!activeRun || activeRun.captures.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-surface-border p-8 text-center">
        <Monitor className="mb-3 h-10 w-10 text-zinc-400" />
        <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">No Captures Generated Yet</h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Run an audit or click "Demo Audit" to capture the multi-viewport matrix.</p>
      </div>
    );
  }

  const filteredCaptures = activeRun.captures.filter((c) => {
    const matchVp = selectedViewport === 'all' || c.viewport.id === selectedViewport;
    const matchTh = selectedTheme === 'all' || c.theme === selectedTheme;
    return matchVp && matchTh;
  });

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-surface-border bg-surface p-4">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Capture Matrix (3 Viewports × 2 Themes)</h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">Deterministic screenshots saved per route with device-accurate viewports.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Viewport Filter */}
          <div className="flex rounded-lg border border-surface-border bg-surface-sunken p-1">
            <button
              onClick={() => setSelectedViewport('all')}
              className={`rounded px-2.5 py-1 font-medium transition-all ${
                selectedViewport === 'all' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              All Viewports
            </button>
            <button
              onClick={() => setSelectedViewport('desktop')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-all ${
                selectedViewport === 'desktop' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              onClick={() => setSelectedViewport('tablet')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-all ${
                selectedViewport === 'tablet' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" /> Tablet
            </button>
            <button
              onClick={() => setSelectedViewport('mobile')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-all ${
                selectedViewport === 'mobile' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </button>
          </div>

          {/* Theme Filter */}
          <div className="flex rounded-lg border border-surface-border bg-surface-sunken p-1">
            <button
              onClick={() => setSelectedTheme('all')}
              className={`rounded px-2.5 py-1 font-medium transition-all ${
                selectedTheme === 'all' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              Both Themes
            </button>
            <button
              onClick={() => setSelectedTheme('light')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-all ${
                selectedTheme === 'light' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light
            </button>
            <button
              onClick={() => setSelectedTheme('dark')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-all ${
                selectedTheme === 'dark' ? 'bg-surface shadow text-teal-800 dark:text-teal-300 font-bold' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCaptures.map((item) => (
          <div
            key={item.id}
            className="group flex flex-col overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-surface-border bg-surface-sunken px-4 py-2.5">
              <div className="flex items-center gap-2">
                {item.viewport.id === 'desktop' && <Monitor className="h-4 w-4 text-zinc-500" />}
                {item.viewport.id === 'tablet' && <Tablet className="h-4 w-4 text-zinc-500" />}
                {item.viewport.id === 'mobile' && <Smartphone className="h-4 w-4 text-zinc-500" />}
                <span className="text-xs font-semibold">{item.viewport.name}</span>
                <span className="text-[11px] text-zinc-500">
                  {item.viewport.width}×{item.viewport.height}
                </span>
              </div>
              <span className="flex items-center gap-1 rounded bg-surface px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                {item.theme === 'light' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                {item.theme}
              </span>
            </div>

            {/* Thumbnail Canvas */}
            <div
              onClick={() => setPreviewItem(item)}
              className="relative flex h-60 cursor-pointer items-center justify-center bg-zinc-950 p-2 overflow-hidden"
            >
              <img
                src={item.dataUrl}
                alt={item.deterministicName}
                className="max-h-full max-w-full rounded object-contain transition-transform group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="flex items-center gap-1.5 rounded-lg bg-black/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  <ExternalLink className="h-3.5 w-3.5" /> View Full Resolution
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-surface-border px-4 py-2 text-[11px] text-zinc-500">
              <span className="truncate font-mono" title={item.deterministicName}>
                {item.deterministicName}
              </span>
              <a
                href={item.dataUrl}
                download={item.deterministicName}
                className="text-brand-600 hover:text-brand-700"
                title="Download screenshot"
              >
                <Download className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Full Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="flex max-h-[90vh] max-w-5xl flex-col rounded-xl border border-zinc-700 bg-zinc-900 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3 text-white">
              <div>
                <h3 className="text-sm font-semibold">{previewItem.deterministicName}</h3>
                <p className="text-xs text-zinc-400">
                  {previewItem.viewport.name} ({previewItem.viewport.width}×{previewItem.viewport.height}) • {previewItem.theme} mode
                </p>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="rounded px-2.5 py-1 text-xs text-zinc-400 hover:text-white"
              >
                Close (ESC)
              </button>
            </div>
            <div className="mt-4 flex-1 overflow-auto rounded bg-black p-2">
              <img src={previewItem.dataUrl} alt={previewItem.deterministicName} className="mx-auto block" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
