import { Sparkles, Key, Lightbulb, Compass, ShieldCheck } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { useSettingsStore } from '../store/settingsStore';

export const AiCritique: React.FC = () => {
  const { activeRun, setSettingsOpen } = useAuditStore();
  const { apiKey, byokProvider } = useSettingsStore();

  if (!activeRun) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-surface-border p-8 text-center">
        <Sparkles className="mb-3 h-10 w-10 text-zinc-400" />
        <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">No AI Critique Available</h3>
        <p className="mt-1 text-sm text-zinc-500">Run an audit to trigger heuristic vision analysis.</p>
      </div>
    );
  }

  const critiques = activeRun.aiCritiques || [];

  return (
    <div className="space-y-6">
      {/* BYOK Status Banner */}
      {!apiKey ? (
        <div className="rounded-xl border border-brand-500/30 bg-brand-50/50 p-6 dark:bg-brand-950/20">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <Key className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-brand-900 dark:text-brand-100">
                  Bring Your Own Key (BYOK) Vision Model
                </h3>
                <p className="text-xs text-brand-700/80 dark:text-brand-300/80">
                  Showing sample simulated heuristic critiques. Add your Gemini, Anthropic, OpenAI, or Ollama key to audit with your preferred live vision model.
                </p>
              </div>
            </div>

            <button
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
            >
              <Key className="h-3.5 w-3.5" />
              Configure BYOK Key
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-surface-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase text-zinc-500">Active BYOK Provider:</span>
              <span className="ml-2 text-xs font-bold capitalize text-zinc-900 dark:text-zinc-100">{byokProvider}</span>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            Manage Keys ↗
          </button>
        </div>
      )}

      {/* Critiques List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            Heuristic Usability Findings ({critiques.length})
          </h2>
          <span className="text-xs text-zinc-500">Nielsen Norman Usability & WCAG 2.2 Visual Guidelines</span>
        </div>

        {critiques.map((critique) => (
          <div
            key={critique.id}
            className="rounded-xl border border-surface-border bg-surface p-5 shadow-sm transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-brand-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                  {critique.heuristic}
                </span>
              </div>
              <span
                className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${
                  critique.severity === 'high'
                    ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                    : critique.severity === 'medium'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                }`}
              >
                {critique.severity} priority
              </span>
            </div>

            <h3 className="mt-3 text-sm font-bold text-zinc-900 dark:text-zinc-100">{critique.title}</h3>

            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-300">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Observation:</span>
                <span>{critique.observation}</span>
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-emerald-50/50 p-3 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                <Lightbulb className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <strong className="block font-semibold">Actionable Fix:</strong>
                  <span>{critique.recommendation}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
