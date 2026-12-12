import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Settings } from '@shared/types';

const defaultSettings: Settings = {
  theme: 'nova-dark',
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  tabSize: 2,
  wordWrap: false,
  minimap: true,
  lineNumbers: true,
  autoSave: false,
  autoSaveDelay: 1000,
  terminalFontSize: 13,
  terminalFontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  terminalTransparency: 0.1,
  terminalBlur: true,
  aiTemperature: 0.7,
  aiMaxTokens: 4096,
  aiDefaultModel: 'openai/gpt-3.5-turbo',
  aiAutoDetectFree: true,
  aiFallbackModels: [],
  keybindings: {},
  extensions: {},
  workspaceSettings: {},
};

interface SettingsState {
  settings: Settings;
  isOpen: boolean;

  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
  toggleSettingsOpen: () => void;
  importSettings: (json: string) => void;
  exportSettings: () => string;
}

export const useSettingsStore = create<SettingsState>()(
  immer((set, get) => ({
    settings: defaultSettings,
    isOpen: false,

    loadSettings: async () => {
      try {
        const api = (window as any).electronAPI;
        if (api?.settings?.getAll) {
          const stored = await api.settings.getAll();
          if (stored) {
            set((s) => {
              Object.assign(s.settings, stored);
            });
          }
        }
      } catch {}
    },

    updateSettings: (updates) => set((s) => {
      Object.assign(s.settings, updates);
      const api = (window as any).electronAPI;
      api?.settings?.set && Object.entries(updates).forEach(([key, value]) => {
        api.settings.set(key, value);
      });
    }),

    resetSettings: () => set((s) => {
      s.settings = { ...defaultSettings };
    }),

    toggleSettingsOpen: () => set((s) => { s.isOpen = !s.isOpen; }),

    importSettings: (json) => {
      try {
        const parsed = JSON.parse(json);
        set((s) => { Object.assign(s.settings, parsed); });
      } catch {}
    },

    exportSettings: () => {
      return JSON.stringify(get().settings, null, 2);
    },
  }))
);
