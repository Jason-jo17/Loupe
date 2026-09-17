import { create } from 'zustand';
import { BYOKProvider, LoupeSettings } from '../core/types';

interface SettingsState extends LoupeSettings {
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setByokProvider: (provider: BYOKProvider) => void;
  setApiKey: (key: string) => void;
  setCustomEndpoint: (endpoint: string) => void;
  setDiffThresholdPercent: (threshold: number) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: 'dark',
  byokProvider: 'gemini',
  apiKey: '',
  customEndpoint: '',
  diffThresholdPercent: 0.2, // Default 0.2% visual diff threshold gate

  setTheme: (theme) => {
    set({ theme });
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  setByokProvider: (byokProvider) => set({ byokProvider }),
  setApiKey: (apiKey) => set({ apiKey }),
  setCustomEndpoint: (customEndpoint) => set({ customEndpoint }),
  setDiffThresholdPercent: (diffThresholdPercent) => set({ diffThresholdPercent }),
}));
