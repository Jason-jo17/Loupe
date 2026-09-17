import { describe, it, expect, beforeEach } from 'vitest';
import {
  saveRunToHistory,
  loadRunsFromHistory,
  clearRunHistory,
  saveBaselinesToStorage,
  loadBaselinesFromStorage,
} from '../src/core/storage/history';
import { AuditRun } from '../src/core/types';

// Mock localStorage for node environment
const mockStorage: Record<string, string> = {};
globalThis.localStorage = {
  getItem: (key: string) => mockStorage[key] || null,
  setItem: (key: string, val: string) => {
    mockStorage[key] = val;
  },
  removeItem: (key: string) => {
    delete mockStorage[key];
  },
  clear: () => {
    for (const k of Object.keys(mockStorage)) delete mockStorage[k];
  },
  key: (idx: number) => Object.keys(mockStorage)[idx] || null,
  length: 0,
};

describe('Storage & History Manager', () => {
  beforeEach(() => {
    clearRunHistory();
  });

  it('saves and loads audit runs from history', () => {
    const run: AuditRun = {
      id: 'run-1',
      targetUrl: 'http://localhost:3000',
      routes: ['/'],
      activeRoute: '/',
      timestamp: new Date().toISOString(),
      status: 'completed',
      captures: [],
      findings: [],
      visualDiffs: {},
      aiCritiques: [],
    };

    saveRunToHistory(run);
    const loaded = loadRunsFromHistory();
    expect(loaded.length).toBe(1);
    expect(loaded[0].id).toBe('run-1');
  });

  it('persists and loads baseline snapshots', () => {
    const baselines = {
      'root_desktop_light.png': 'data:image/png;base64,abc123',
    };

    saveBaselinesToStorage(baselines);
    const loaded = loadBaselinesFromStorage();
    expect(loaded['root_desktop_light.png']).toBe('data:image/png;base64,abc123');
  });
});
