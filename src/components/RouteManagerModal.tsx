import React, { useState, useEffect } from 'react';
import { X, Globe, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';

export const RouteManagerModal: React.FC = () => {
  const {
    routeManagerOpen,
    setRouteManagerOpen,
    routes,
    addRoute,
    removeRoute,
    activeRoute,
    setActiveRoute,
  } = useAuditStore();

  const [newRouteInput, setNewRouteInput] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && routeManagerOpen) {
        setRouteManagerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [routeManagerOpen, setRouteManagerOpen]);

  if (!routeManagerOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRouteInput.trim()) return;
    addRoute(newRouteInput);
    setNewRouteInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => setRouteManagerOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-surface-border bg-surface p-6 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-surface-border pb-4">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Route Manager</h3>
          </div>
          <button
            onClick={() => setRouteManagerOpen(false)}
            className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            aria-label="Close route manager"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-300">
          Configure application paths to crawl and capture across the multi-viewport matrix.
        </p>

        {/* Add route form */}
        <form onSubmit={handleAdd} className="mt-4 flex gap-2">
          <label htmlFor="new-route-input" className="sr-only">Add new route path</label>
          <input
            id="new-route-input"
            type="text"
            value={newRouteInput}
            onChange={(e) => setNewRouteInput(e.target.value)}
            placeholder="/pricing or /dashboard..."
            className="flex-1 rounded-lg border border-surface-border bg-surface-sunken px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none dark:text-zinc-100"
          />
          <button
            type="submit"
            className="flex items-center gap-1 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Add Route
          </button>
        </form>

        {/* Route list */}
        <div className="mt-4 max-h-60 overflow-y-auto space-y-2">
          {routes.map((r) => {
            const isActive = r === activeRoute;
            return (
              <div
                key={r}
                className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-all ${
                  isActive
                    ? 'border-teal-500/50 bg-teal-50/50 dark:bg-teal-950/30'
                    : 'border-surface-border bg-surface-sunken'
                }`}
              >
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveRoute(r)}
                    className="flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:text-teal-600"
                  >
                    {isActive ? (
                      <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-zinc-400 inline-block" />
                    )}
                    <span>{r}</span>
                  </button>
                  {isActive && (
                    <span className="rounded bg-teal-700 text-white px-1.5 py-0.2 text-[10px] font-bold">
                      Active
                    </span>
                  )}
                </div>

                {routes.length > 1 && (
                  <button
                    onClick={() => removeRoute(r)}
                    className="p-1 text-zinc-400 hover:text-red-600"
                    aria-label={`Remove route ${r}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setRouteManagerOpen(false)}
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
