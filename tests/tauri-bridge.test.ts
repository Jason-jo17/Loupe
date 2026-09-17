import { describe, it, expect } from 'vitest';
import { isTauriEnvironment, getAppEnvInfo } from '../src/core/storage/tauri-bridge';

describe('Tauri Bridge & Safe Fallback', () => {
  it('detects standard web environment when __TAURI_INTERNALS__ is not present', () => {
    expect(isTauriEnvironment()).toBe(false);
  });

  it('provides safe environment info in browser fallback mode', async () => {
    const env = await getAppEnvInfo();
    expect(env.name).toContain('Loupe Studio');
    expect(env.version).toBe('0.1.0');
    expect(env.isTauriNative).toBe(false);
    expect(env.localFirst).toBe(true);
  });
});
