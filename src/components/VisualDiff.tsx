import React, { useState } from 'react';
import { Layers, CheckCircle, XCircle, RefreshCw, Eye, ChevronsLeftRight } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { useSettingsStore } from '../store/settingsStore';
import { WipeDiffSlider } from './WipeDiffSlider';

export const VisualDiff: React.FC = () => {
  const { activeRun, baselines, saveCurrentAsBaseline } = useAuditStore();
  const { diffThresholdPercent, setDiffThresholdPercent } = useSettingsStore();
  const [selectedCaptureName, setSelectedCaptureName] = useState<string>('');
  const [viewMode, setViewMode] = useState<'diff' | 'side-by-side' | 'split-wipe'>('diff');

  if (!activeRun || activeRun.captures.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-surface-border p-8 text-center">
        <Layers className="mb-3 h-10 w-10 text-zinc-400" />
        <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">No Visual Diff Data</h3>
        <p className="mt-1 text-sm text-zinc-500">Run an audit to generate visual regression diffs against baselines.</p>
      </div>
    );
  }

  const diffEntries = Object.entries(activeRun.visualDiffs);
  const currentDiffName = selectedCaptureName || (diffEntries[0] ? diffEntries[0][0] : '');
  const activeDiff = activeRun.visualDiffs[currentDiffName];
  const currentCapture = activeRun.captures.find((c) => c.deterministicName === currentDiffName);
  const baselineDataUrl = baselines[currentDiffName];

  return (
    <div className="space-y-6">
      {/* Top Header and Threshold Gate */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-surface-border bg-surface p-4">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Visual Regression (pixelmatch + odiff clustering)</h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-300">Compares current screenshots against baseline snapshots with bounding-box highlights.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Threshold input */}
          <div className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-sunken px-3 py-1.5 text-xs">
            <label htmlFor="gate-threshold-input" className="text-zinc-700 dark:text-zinc-300 font-medium">Gate Threshold:</label>
            <input
              id="gate-threshold-input"
              type="number"
              step="0.05"
              min="0"
              max="10"
              aria-label="Visual regression diff threshold percentage"
              value={diffThresholdPercent}
              onChange={(e) => setDiffThresholdPercent(parseFloat(e.target.value) || 0.2)}
              className="w-16 rounded bg-surface px-1.5 py-0.5 text-center font-mono font-bold border border-surface-border text-zinc-900 dark:text-zinc-100"
            />
            <span className="font-medium text-zinc-700 dark:text-zinc-300">%</span>
          </div>

          <button
            onClick={saveCurrentAsBaseline}
            className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            title="Set current captures as the new baseline"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Update Baselines
          </button>
        </div>
      </div>

      {/* Snapshot Selector Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-surface-border pb-2 text-xs">
        {activeRun.captures.map((cap) => {
          const diff = activeRun.visualDiffs[cap.deterministicName];
          const isSelected = cap.deterministicName === currentDiffName;
          const passed = diff ? diff.passed : true;

          return (
            <button
              key={cap.id}
              onClick={() => setSelectedCaptureName(cap.deterministicName)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 font-medium transition-all ${
                isSelected
                  ? 'bg-brand-50 text-brand-800 border border-brand-500/30 dark:bg-brand-950/40 dark:text-brand-300'
                  : 'bg-surface border border-surface-border text-zinc-600 hover:bg-surface-sunken dark:text-zinc-400'
              }`}
            >
              <span>{cap.viewport.name} ({cap.theme})</span>
              {diff ? (
                <span className={`flex items-center gap-1 font-mono text-[11px] ${passed ? 'text-emerald-600' : 'text-red-500 font-bold'}`}>
                  {passed ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {diff.diffPercentage}%
                </span>
              ) : (
                <span className="rounded bg-zinc-200 px-1.5 py-0.2 text-[10px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  Baseline Set
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Diff Display */}
      {activeDiff ? (
        <div className="space-y-4">
          {/* Status Metric Card */}
          <div className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
            activeDiff.passed
              ? 'border-emerald-500/30 bg-emerald-50/50 text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200'
              : 'border-red-500/30 bg-red-50/50 text-red-900 dark:bg-red-950/20 dark:text-red-200'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-white ${
                activeDiff.passed ? 'bg-emerald-600' : 'bg-red-600'
              }`}>
                {activeDiff.passed ? <CheckCircle className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
              </div>
              <div>
                <div className="font-bold text-sm">
                  {activeDiff.passed ? 'Visual Regression Gate PASSED' : 'Visual Regression Gate FAILED'}
                </div>
                <div className="text-xs opacity-90">
                  {activeDiff.diffPixels.toLocaleString()} mismatching pixels ({activeDiff.diffPercentage}%) across {activeDiff.regionGroups.length} clustered regions.
                </div>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex rounded-lg border border-surface-border bg-surface p-1 text-xs">
              <button
                onClick={() => setViewMode('split-wipe')}
                className={`flex items-center gap-1 rounded px-3 py-1 font-medium transition-all ${
                  viewMode === 'split-wipe' ? 'bg-teal-700 text-white font-bold' : 'text-zinc-700 dark:text-zinc-200 hover:bg-surface-sunken'
                }`}
              >
                <ChevronsLeftRight className="h-3.5 w-3.5" /> Split Wipe
              </button>
              <button
                onClick={() => setViewMode('diff')}
                className={`flex items-center gap-1 rounded px-3 py-1 font-medium transition-all ${
                  viewMode === 'diff' ? 'bg-teal-700 text-white font-bold' : 'text-zinc-700 dark:text-zinc-200 hover:bg-surface-sunken'
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> Heatmap Diff
              </button>
              <button
                onClick={() => setViewMode('side-by-side')}
                className={`flex items-center gap-1 rounded px-3 py-1 font-medium transition-all ${
                  viewMode === 'side-by-side' ? 'bg-teal-700 text-white font-bold' : 'text-zinc-700 dark:text-zinc-200 hover:bg-surface-sunken'
                }`}
              >
                Side-by-Side
              </button>
            </div>
          </div>

          {/* Render Area */}
          {viewMode === 'split-wipe' ? (
            <WipeDiffSlider
              baselineUrl={baselineDataUrl || ''}
              currentUrl={currentCapture?.dataUrl || ''}
            />
          ) : viewMode === 'diff' ? (
            <div className="relative overflow-hidden rounded-xl border border-surface-border bg-zinc-950 p-4 text-center">
              <div className="mb-2 text-xs text-zinc-400 font-mono">Diff Heatmap with Region Clusters</div>
              <div className="relative inline-block max-w-full">
                <img
                  src={activeDiff.diffImageDataUrl}
                  alt="Visual diff heatmap"
                  className="max-h-[600px] w-auto rounded border border-zinc-800"
                />
                {/* Overlay bounding boxes for clustered regions */}
                {activeDiff.regionGroups.map((box, idx) => (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: `${box.x}px`,
                      top: `${box.y}px`,
                      width: `${box.width}px`,
                      height: `${box.height}px`,
                    }}
                    className="border-2 border-red-500 bg-red-500/10 pointer-events-none transition-all"
                    title={`Region #${idx + 1}: ${box.width}×${box.height}px`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-surface-border bg-surface p-4">
                <h4 className="mb-2 text-xs font-bold text-zinc-500">BASELINE</h4>
                <div className="bg-zinc-950 p-2 rounded">
                  <img src={baselineDataUrl} alt="Baseline snapshot" className="max-h-[500px] w-full object-contain" />
                </div>
              </div>
              <div className="rounded-xl border border-surface-border bg-surface p-4">
                <h4 className="mb-2 text-xs font-bold text-zinc-500">CURRENT RUN</h4>
                <div className="bg-zinc-950 p-2 rounded">
                  <img src={currentCapture?.dataUrl} alt="Current snapshot" className="max-h-[500px] w-full object-contain" />
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-surface-border bg-surface p-8 text-center">
          <CheckCircle className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">Baseline Snapshot Established</h3>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            This snapshot has been stored as the ground-truth baseline. Subsequent runs will compare pixel diffs against this image.
          </p>
        </div>
      )}
    </div>
  );
};
