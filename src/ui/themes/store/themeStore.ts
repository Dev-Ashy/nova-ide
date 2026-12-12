import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { buildInThemes, type NovaTheme } from './builtinThemes';

interface ThemeState {
  themes: NovaTheme[];
  currentTheme: NovaTheme;
  isCustomizing: boolean;

  setTheme: (themeId: string) => void;
  addTheme: (theme: NovaTheme) => void;
  removeTheme: (themeId: string) => void;
  updateTheme: (themeId: string, updates: Partial<NovaTheme>) => void;
  toggleCustomizing: () => void;
  importTheme: (theme: NovaTheme) => void;
  exportTheme: (themeId: string) => NovaTheme | undefined;
}

export const useThemeStore = create<ThemeState>()(
  immer((set, get) => ({
    themes: buildInThemes,
    currentTheme: buildInThemes[0],
    isCustomizing: false,

    setTheme: (themeId) => set((state) => {
      const theme = state.themes.find((t) => t.id === themeId);
      if (theme) {
        state.currentTheme = theme;
        state.themes.forEach((t) => { t.isActive = t.id === themeId; });
      }
    }),

    addTheme: (theme) => set((state) => {
      state.themes.push(theme);
    }),

    removeTheme: (themeId) => set((state) => {
      if (themeId === 'nova-dark' || themeId === 'nova-light') return;
      state.themes = state.themes.filter((t) => t.id !== themeId);
    }),

    updateTheme: (themeId, updates) => set((state) => {
      const theme = state.themes.find((t) => t.id === themeId);
      if (theme) Object.assign(theme, updates);
    }),

    toggleCustomizing: () => set((state) => { state.isCustomizing = !state.isCustomizing; }),

    importTheme: (theme) => set((state) => {
      const existing = state.themes.findIndex((t) => t.id === theme.id);
      if (existing >= 0) {
        state.themes[existing] = theme;
      } else {
        state.themes.push(theme);
      }
    }),

    exportTheme: (themeId) => {
      return get().themes.find((t) => t.id === themeId);
    },
  }))
);
