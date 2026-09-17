import React, { useEffect } from 'react';
import { X, History, Trash2, ExternalLink, ShieldAlert, Monitor, CheckCircle, XCircle } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { clearRunHistory } from '../core/storage/history';
import { AuditRun } from '../core/types';

export const HistoryModal: React.FC = () => {
  const { historyOpen, setHistoryOpen, history, setHistory, setActiveRun } = useAuditStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && historyOpen) {
        setHistoryOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyOpen, setHistoryOpen]);

  if (!historyOpen) return null;

  const handleSelectRun = (run: AuditRun) => {
    setActiveRun(run);
    setHistoryOpen(false);
  };

  const handleClearAll = () => {
    if (window.confirm('Clear all audit run history?')) {
      clearRunHistory();
      setHistory([]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => setHistoryOpen(false)}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-surface-border bg-surface p-6 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-surface-border pb-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Audit Run History</h3>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-1 rounded-lg border border-surface-border px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear History
              </button>
            )}
            <button
              onClick={() => setHistoryOpen(false)}
              className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              aria-label="Close history modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-3">
          {history.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No audit runs recorded yet. Runs are saved automatically when audits complete.
            </div>
          ) : (
            history.map((run) => {
              const diffs = Object.values(run.visualDiffs || {});
              const diffPass = diffs.every((d) => d.passed);
              const dateStr = new Date(run.timestamp).toLocaleString();

              return (
                <div
                  key={run.id}
                  onClick={() => handleSelectRun(run)}
                  className="cursor-pointer rounded-xl border border-surface-border bg-surface-sunken p-4 transition-all hover:border-teal-500 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{run.targetUrl}</span>
                    <span className="text-[11px] text-zinc-500">{dateStr}</span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                      {run.findings?.length || 0} a11y issues
                    </span>

                    <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                      <Monitor className="h-3.5 w-3.5 text-teal-600" />
                      {run.captures?.length || 0} screenshots
                    </span>

                    <span className={`flex items-center gap-1 font-bold ${diffPass ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600'}`}>
                      {diffPass ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {diffPass ? 'Diff Pass' : 'Diff Failed'}
                    </span>

                    <span className="ml-auto text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1">
                      Load Results <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
