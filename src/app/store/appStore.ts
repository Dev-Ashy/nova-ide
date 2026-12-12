import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface Workspace {
  path: string;
  name: string;
  folders: string[];
}

interface AppState {
  hasWorkspace: boolean;
  workspace: Workspace | null;
  activePanel: string | null;
  activeSidebar: string;
  showCommandPalette: boolean;
  showAIChat: boolean;
  showSettings: boolean;
  showExtensions: boolean;
  isMaximized: boolean;
  isFullscreen: boolean;
  notifications: Notification[];
  loading: boolean;

  initializeApp: () => Promise<void>;
  setWorkspace: (workspace: Workspace | null) => void;
  setActivePanel: (panel: string | null) => void;
  setActiveSidebar: (sidebar: string) => void;
  toggleCommandPalette: () => void;
  toggleAIChat: () => void;
  toggleSettings: () => void;
  toggleExtensions: () => void;
  setMaximized: (val: boolean) => void;
  setFullscreen: (val: boolean) => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  setLoading: (val: boolean) => void;
}

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  duration?: number;
}

let notifCounter = 0;

export const useAppStore = create<AppState>()(
  immer((set) => ({
    hasWorkspace: false,
    workspace: null,
    activePanel: null,
    activeSidebar: 'explorer',
    showCommandPalette: false,
    showAIChat: false,
    showSettings: false,
    showExtensions: false,
    isMaximized: false,
    isFullscreen: false,
    notifications: [],
    loading: false,

    initializeApp: async () => {
      set((state) => { state.loading = true; });
      try {
        const api = (window as any).electronAPI;
        if (api?.settings) {
          const recentWorkspace = await api.settings.get('recentWorkspace');
          if (recentWorkspace) {
            set((state) => {
              state.workspace = recentWorkspace;
              state.hasWorkspace = true;
            });
          }
        }
      } catch {}
      set((state) => { state.loading = false; });
    },

    setWorkspace: (workspace) => set((state) => {
      state.workspace = workspace;
      state.hasWorkspace = workspace !== null;
    }),

    setActivePanel: (panel) => set((state) => { state.activePanel = panel; }),
    setActiveSidebar: (sidebar) => set((state) => { state.activeSidebar = sidebar; }),

    toggleCommandPalette: () => set((state) => { state.showCommandPalette = !state.showCommandPalette; }),
    toggleAIChat: () => set((state) => { state.showAIChat = !state.showAIChat; }),
    toggleSettings: () => set((state) => { state.showSettings = !state.showSettings; }),
    toggleExtensions: () => set((state) => { state.showExtensions = !state.showExtensions; }),

    setMaximized: (val) => set((state) => { state.isMaximized = val; }),
    setFullscreen: (val) => set((state) => { state.isFullscreen = val; }),

    addNotification: (notification) => set((state) => {
      const id = `notif-${++notifCounter}`;
      state.notifications.push({ ...notification, id });
    }),

    removeNotification: (id) => set((state) => {
      state.notifications = state.notifications.filter((n) => n.id !== id);
    }),

    setLoading: (val) => set((state) => { state.loading = val; }),
  }))
);
