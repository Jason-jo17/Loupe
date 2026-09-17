import { AuditRun } from '../types';

const STORAGE_KEY_RUNS = 'loupe_audit_runs_v1';
const STORAGE_KEY_BASELINES = 'loupe_baselines_v1';

export function saveRunToHistory(run: AuditRun): void {
  try {
    const existing = loadRunsFromHistory();
    // Keep max 20 runs in local history
    const updated = [run, ...existing.filter((r) => r.id !== run.id)].slice(0, 20);
    localStorage.setItem(STORAGE_KEY_RUNS, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to save run to local history:', e);
  }
}

export function loadRunsFromHistory(): AuditRun[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_RUNS);
    if (!data) return [];
    return JSON.parse(data) as AuditRun[];
  } catch {
    return [];
  }
}

export function clearRunHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_RUNS);
  } catch (e) {
    console.warn('Failed to clear history:', e);
  }
}

export function saveBaselinesToStorage(baselines: Record<string, string>): void {
  try {
    localStorage.setItem(STORAGE_KEY_BASELINES, JSON.stringify(baselines));
  } catch (e) {
    console.warn('Failed to save baselines to storage:', e);
  }
}

export function loadBaselinesFromStorage(): Record<string, string> {
  try {
    const data = localStorage.getItem(STORAGE_KEY_BASELINES);
    if (!data) return {};
    return JSON.parse(data);
  } catch {
    return {};
  }
}
