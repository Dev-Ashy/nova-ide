import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { TerminalSession, TerminalTheme } from '@shared/types';

interface TerminalState {
  sessions: TerminalSession[];
  activeTerminalId: string | null;
  defaultShell: string;
  defaultTheme: TerminalTheme;

  createSession: (id?: string, shell?: string, cwd?: string) => string;
  killSession: (id: string) => void;
  setActiveTerminal: (id: string) => void;
  renameSession: (id: string, name: string) => void;
  setTheme: (id: string, theme: TerminalTheme) => void;
  setDefaultShell: (shell: string) => void;
}

let terminalCounter = 0;

const defaultTerminalTheme: TerminalTheme = {
  background: '#0a0a0f',
  foreground: '#e2e8f0',
  cursor: '#6366f1',
  cursorAccent: '#0a0a0f',
  selectionBackground: 'rgba(99,102,241,0.4)',
  black: '#1c1c26',
  red: '#ef4444',
  green: '#10b981',
  yellow: '#f59e0b',
  blue: '#6366f1',
  magenta: '#ec4899',
  cyan: '#06b6d4',
  white: '#e2e8f0',
  brightBlack: '#64748b',
  brightRed: '#f87171',
  brightGreen: '#34d399',
  brightYellow: '#fbbf24',
  brightBlue: '#818cf8',
  brightMagenta: '#f472b6',
  brightCyan: '#22d3ee',
  brightWhite: '#f8fafc',
};

export const useTerminalStore = create<TerminalState>()(
  immer((set, get) => ({
    sessions: [],
    activeTerminalId: null,
    defaultShell: process.platform === 'win32' ? 'powershell.exe' : process.platform === 'darwin' ? 'zsh' : 'bash',
    defaultTheme: defaultTerminalTheme,

    createSession: (id, shell, cwd) => {
      const sessionId = id || `term-${++terminalCounter}`;
      const session: TerminalSession = {
        id: sessionId,
        name: `Terminal ${terminalCounter}`,
        shell: shell || get().defaultShell,
        cwd: cwd || process.cwd(),
        theme: defaultTerminalTheme,
      };
      set((s) => {
        s.sessions.push(session);
        s.activeTerminalId = sessionId;
      });
      return sessionId;
    },

    killSession: (id) => set((s) => {
      const idx = s.sessions.findIndex((se) => se.id === id);
      if (idx >= 0) {
        s.sessions.splice(idx, 1);
        if (s.activeTerminalId === id) {
          s.activeTerminalId = s.sessions[0]?.id || null;
        }
      }
    }),

    setActiveTerminal: (id) => set((s) => { s.activeTerminalId = id; }),

    renameSession: (id, name) => set((s) => {
      const session = s.sessions.find((se) => se.id === id);
      if (session) session.name = name;
    }),

    setTheme: (id, theme) => set((s) => {
      const session = s.sessions.find((se) => se.id === id);
      if (session) session.theme = theme;
    }),

    setDefaultShell: (shell) => set((s) => { s.defaultShell = shell; }),
  }))
);
