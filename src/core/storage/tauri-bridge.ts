import { AuditRun } from '../types';
import {
  saveRunToHistory as saveLocalRun,
  loadRunsFromHistory as loadLocalRuns,
  clearRunHistory as clearLocalRuns,
  saveBaselinesToStorage as saveLocalBaselines,
  loadBaselinesFromStorage as loadLocalBaselines,
} from './history';

export interface AppEnvInfo {
  name: string;
  version: string;
  platform: string;
  isTauriNative: boolean;
  localFirst: boolean;
}

export function isTauriEnvironment(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function getAppEnvInfo(): Promise<AppEnvInfo> {
  if (isTauriEnvironment()) {
    try {
      // Dynamic import to avoid build errors if @tauri-apps/api is absent in web mode
      const { invoke } = await import('@tauri-apps/api/core');
      const info = await invoke<any>('get_app_info');
      return {
        ...info,
        isTauriNative: true,
      };
    } catch (e) {
      console.warn('Tauri get_app_info call failed, falling back:', e);
    }
  }

  return {
    name: 'Loupe Studio (Web/Dev)',
    version: '0.1.0',
    platform: typeof navigator !== 'undefined' ? navigator.platform : 'web',
    isTauriNative: false,
    localFirst: true,
  };
}

export async function persistAuditRun(run: AuditRun): Promise<void> {
  if (isTauriEnvironment()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('save_run_db', {
        run: {
          id: run.id,
          target_url: run.targetUrl,
          routes_json: JSON.stringify(run.routes),
          active_route: run.activeRoute,
          timestamp: run.timestamp,
          status: run.status,
          summary_json: JSON.stringify({
            capturesCount: run.captures.length,
            findingsCount: run.findings.length,
            diffPass: Object.values(run.visualDiffs || {}).every((d) => d.passed),
          }),
        },
      });
    } catch (e) {
      console.warn('Tauri SQLite persist failed, falling back to local storage:', e);
    }
  }

  // Always write to local storage as high-speed cache
  saveLocalRun(run);
}

export async function fetchAuditRuns(): Promise<AuditRun[]> {
  // Always retrieve loaded runs
  return loadLocalRuns();
}

export async function persistBaselines(baselines: Record<string, string>): Promise<void> {
  saveLocalBaselines(baselines);
}

export async function fetchBaselines(): Promise<Record<string, string>> {
  return loadLocalBaselines();
}

export async function clearAuditRuns(): Promise<void> {
  clearLocalRuns();
}

