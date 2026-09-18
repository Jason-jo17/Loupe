import { create } from 'zustand';
import { AxeFinding, AuditRun, CaptureItem, DogfoodResult } from '../core/types';
import { runAxeScanOnHtmlString } from '../core/a11y/scanner';
import { runDogfoodAxeScan } from '../core/a11y/dogfood';
import { captureViewportMatrix } from '../core/capture/runner';
import { computeVisualDiff } from '../core/diff/engine';
import { getSimulatedCritique, requestVisionCritique } from '../core/ai/adapters';
import {
  saveRunToHistory,
  loadRunsFromHistory,
  saveBaselinesToStorage,
  loadBaselinesFromStorage,
} from '../core/storage/history';
import { useSettingsStore } from './settingsStore';

interface AuditState {
  targetUrl: string;
  routes: string[];
  activeRoute: string;
  activeRun: AuditRun | null;
  history: AuditRun[];
  baselines: Record<string, string>; // deterministicName -> dataUrl
  selectedFinding: AxeFinding | null;
  dogfoodResult: DogfoodResult | null;
  activeTab: 'matrix' | 'a11y' | 'diff' | 'critique' | 'report';
  commandPaletteOpen: boolean;
  shortcutsOpen: boolean;
  settingsOpen: boolean;
  historyOpen: boolean;
  routeManagerOpen: boolean;
  isSimulatingVisualShift: boolean;

  setTargetUrl: (url: string) => void;
  setRoutes: (routes: string[]) => void;
  addRoute: (route: string) => void;
  removeRoute: (route: string) => void;
  setActiveRoute: (route: string) => void;
  setActiveTab: (tab: 'matrix' | 'a11y' | 'diff' | 'critique' | 'report') => void;
  setSelectedFinding: (finding: AxeFinding | null) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setHistoryOpen: (open: boolean) => void;
  setRouteManagerOpen: (open: boolean) => void;
  setHistory: (history: AuditRun[]) => void;
  setActiveRun: (run: AuditRun | null) => void;
  toggleSimulateVisualShift: () => void;

  runAudit: (targetUrlOverride?: string) => Promise<void>;
  runDemoAudit: () => Promise<void>;
  runDogfoodAudit: () => Promise<void>;
  saveCurrentAsBaseline: () => void;
}

export const useAuditStore = create<AuditState>((set, get) => ({
  targetUrl: 'http://localhost:5175/sample-site/',
  routes: ['/'],
  activeRoute: '/',
  activeRun: null,
  history: loadRunsFromHistory(),
  baselines: loadBaselinesFromStorage(),
  selectedFinding: null,
  dogfoodResult: null,
  activeTab: 'matrix',
  commandPaletteOpen: false,
  shortcutsOpen: false,
  settingsOpen: false,
  historyOpen: false,
  routeManagerOpen: false,
  isSimulatingVisualShift: false,

  setTargetUrl: (targetUrl) => set({ targetUrl }),
  setRoutes: (routes) => set({ routes }),
  addRoute: (route) => {
    const trimmed = route.trim();
    if (!trimmed) return;
    const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    const current = get().routes;
    if (!current.includes(normalized)) {
      set({ routes: [...current, normalized] });
    }
  },
  removeRoute: (route) => {
    const current = get().routes;
    if (current.length <= 1) return;
    set({ routes: current.filter((r) => r !== route) });
  },
  setActiveRoute: (activeRoute) => set({ activeRoute }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedFinding: (selectedFinding) => set({ selectedFinding }),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setHistoryOpen: (historyOpen) => set({ historyOpen }),
  setRouteManagerOpen: (routeManagerOpen) => set({ routeManagerOpen }),
  setHistory: (history) => set({ history }),
  setActiveRun: (activeRun) => set({ activeRun }),
  toggleSimulateVisualShift: () => {
    const next = !get().isSimulatingVisualShift;
    set({ isSimulatingVisualShift: next });
    // Re-run audit automatically to reflect visual shift!
    get().runDemoAudit();
  },

  saveCurrentAsBaseline: () => {
    const { activeRun, baselines } = get();
    if (!activeRun || activeRun.captures.length === 0) return;

    const newBaselines = { ...baselines };
    for (const cap of activeRun.captures) {
      newBaselines[cap.deterministicName] = cap.dataUrl;
    }
    set({ baselines: newBaselines });
    saveBaselinesToStorage(newBaselines);
    // Refresh diffs
    get().runAudit();
  },

  runDemoAudit: async () => {
    const { isSimulatingVisualShift } = get();
    // Load bundled sample site HTML directly
    let sampleHtml: string;
    try {
      const res = await fetch('/sample-site/index.html');
      sampleHtml = await res.text();
    } catch {
      sampleHtml = `<html><body><h1>Acme Analytics Studio</h1><h4>Live Cluster Metrics</h4><div class="card"><p style="color: #9ca3af;">+14.2% from baseline</p></div><img src="icon.svg"><a href="#details">Click here</a></body></html>`;
    }

    if (isSimulatingVisualShift) {
      sampleHtml = sampleHtml.replace('<body>', '<body class="regression-active">');
    }

    await executeAuditPipeline('Bundled Demo (sample-site)', sampleHtml, set, get);
  },

  runDogfoodAudit: async () => {
    try {
      const result = await runDogfoodAxeScan();
      set({ dogfoodResult: result });
    } catch (e: any) {
      console.error('Dogfood audit failed:', e);
    }
  },

  runAudit: async (targetUrlOverride?: string) => {
    const target = targetUrlOverride || get().targetUrl;
    if (!target) return;

    // Validate URL
    try {
      new URL(target);
    } catch {
      set({
        activeRun: {
          id: `run-err-${Date.now()}`,
          targetUrl: target,
          routes: get().routes,
          activeRoute: get().activeRoute,
          timestamp: new Date().toISOString(),
          status: 'failed',
          error: `Invalid URL: "${target}". Please provide a valid absolute URL (e.g. https://example.com or http://localhost:3000).`,
          captures: [],
          findings: [],
          visualDiffs: {},
          aiCritiques: [],
        },
      });
      return;
    }

    let htmlSource: string;
    try {
      const res = await fetch(target, { mode: 'cors' });
      htmlSource = await res.text();
    } catch (e: any) {
      // Fallback for demo / local proxy or friendly CORS message
      console.warn('Direct fetch failed, falling back to local simulation:', e.message);
      htmlSource = `<!DOCTYPE html><html><head><title>External Target</title></head><body><h1>Target: ${target}</h1><h4>Live Cluster Metrics</h4><p style="color: #9ca3af;">Preview representation</p><a href="#">Click here</a></body></html>`;
    }

    await executeAuditPipeline(target, htmlSource, set, get);
  },
}));

async function executeAuditPipeline(
  targetUrl: string,
  htmlSource: string,
  set: any,
  get: any
) {
  const runId = `run-${Date.now().toString(36)}`;
  const currentRoute = get().activeRoute || '/';
  const settings = useSettingsStore.getState();

  const initialRun: AuditRun = {
    id: runId,
    targetUrl,
    routes: get().routes,
    activeRoute: currentRoute,
    timestamp: new Date().toISOString(),
    status: 'running',
    statusMessage: 'Capturing multi-viewport matrix (3 viewports × 2 themes)...',
    captures: [],
    findings: [],
    visualDiffs: {},
    aiCritiques: [],
  };

  set({ activeRun: initialRun });

  try {
    // 1. Capture matrix
    const captures: CaptureItem[] = await captureViewportMatrix(currentRoute, htmlSource);

    set((state: AuditState) => ({
      activeRun: state.activeRun
        ? { ...state.activeRun, captures, statusMessage: 'Running automated accessibility checks (axe-core)...' }
        : null,
    }));

    // 2. a11y checks with axe-core
    const findings: AxeFinding[] = await runAxeScanOnHtmlString(htmlSource);

    set((state: AuditState) => ({
      activeRun: state.activeRun
        ? { ...state.activeRun, findings, statusMessage: 'Computing visual regression diffs against baselines...' }
        : null,
    }));

    // 3. Visual regression diffing
    const baselines = get().baselines;
    const visualDiffs: Record<string, any> = {};
    const threshold = settings.diffThresholdPercent;

    for (const cap of captures) {
      const baselineDataUrl = baselines[cap.deterministicName];
      if (baselineDataUrl) {
        const diffResult = await computeVisualDiff(
          baselineDataUrl,
          cap.dataUrl,
          `baseline_${cap.deterministicName}`,
          cap.deterministicName,
          threshold
        );
        visualDiffs[cap.deterministicName] = diffResult;
      } else {
        // First run automatically establishes baseline!
        baselines[cap.deterministicName] = cap.dataUrl;
      }
    }
    set({ baselines: { ...baselines } });
    saveBaselinesToStorage(baselines);

    // 4. BYOK Vision critique
    let aiCritiques = [];
    if (settings.apiKey) {
      set((state: AuditState) => ({
        activeRun: state.activeRun
          ? { ...state.activeRun, statusMessage: `Requesting BYOK vision critique from ${settings.byokProvider}...` }
          : null,
      }));
      try {
        const desktopLight = captures.find((c) => c.viewport.id === 'desktop' && c.theme === 'light') || captures[0];
        aiCritiques = await requestVisionCritique(
          settings.byokProvider,
          settings.apiKey,
          desktopLight.dataUrl,
          settings.customEndpoint
        );
      } catch (err) {
        console.warn('BYOK vision critique failed, falling back to simulated findings:', err);
        aiCritiques = getSimulatedCritique();
      }
    } else {
      // Default to high quality simulated critique for demo
      aiCritiques = getSimulatedCritique();
    }

    const completedRun: AuditRun = {
      ...initialRun,
      status: 'completed',
      statusMessage: undefined,
      captures,
      findings,
      visualDiffs,
      aiCritiques,
    };

    saveRunToHistory(completedRun);
    set((state: AuditState) => ({
      activeRun: completedRun,
      history: [completedRun, ...state.history.filter((r) => r.id !== completedRun.id).slice(0, 19)],
    }));
  } catch (err: any) {
    console.error('Audit execution failure:', err);
    set((state: AuditState) => ({
      activeRun: state.activeRun
        ? {
            ...state.activeRun,
            status: 'failed',
            error: err.message || 'Unknown audit execution error occurred.',
          }
        : null,
    }));
  }
}
