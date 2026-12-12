import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { DebugConfig, Breakpoint } from '@shared/types';

interface DebugState {
  isRunning: boolean;
  isPaused: boolean;
  currentConfig: DebugConfig | null;
  configs: DebugConfig[];
  breakpoints: Breakpoint[];
  variables: Record<string, any>[];
  callStack: { name: string; file: string; line: number }[];
  watchExpressions: { expression: string; value: any }[];
  output: string[];

  startDebugging: (config?: DebugConfig) => void;
  stopDebugging: () => void;
  pauseDebugging: () => void;
  continueDebugging: () => void;
  stepOver: () => void;
  stepInto: () => void;
  stepOut: () => void;
  addBreakpoint: (breakpoint: Breakpoint) => void;
  removeBreakpoint: (filePath: string, line: number) => void;
  toggleBreakpoint: (filePath: string, line: number) => void;
  addWatch: (expression: string) => void;
  removeWatch: (expression: string) => void;
  addOutput: (text: string) => void;
  clearOutput: () => void;
  setVariables: (variables: Record<string, any>[]) => void;
  setCallStack: (stack: { name: string; file: string; line: number }[]) => void;
}

export const useDebugStore = create<DebugState>()(
  immer((set) => ({
    isRunning: false,
    isPaused: false,
    currentConfig: null,
    configs: [],
    breakpoints: [],
    variables: [],
    callStack: [],
    watchExpressions: [],
    output: [],

    startDebugging: (config) => set((s) => {
      s.isRunning = true;
      s.isPaused = false;
      s.currentConfig = config || null;
      s.output = [];
    }),

    stopDebugging: () => set((s) => {
      s.isRunning = false;
      s.isPaused = false;
      s.currentConfig = null;
      s.variables = [];
      s.callStack = [];
    }),

    pauseDebugging: () => set((s) => { s.isPaused = true; }),
    continueDebugging: () => set((s) => { s.isPaused = false; }),
    stepOver: () => {},
    stepInto: () => {},
    stepOut: () => {},

    addBreakpoint: (breakpoint) => set((s) => {
      const existing = s.breakpoints.findIndex(
        (b) => b.filePath === breakpoint.filePath && b.line === breakpoint.line
      );
      if (existing < 0) s.breakpoints.push(breakpoint);
    }),

    removeBreakpoint: (filePath, line) => set((s) => {
      s.breakpoints = s.breakpoints.filter((b) => !(b.filePath === filePath && b.line === line));
    }),

    toggleBreakpoint: (filePath, line) => set((s) => {
      const existing = s.breakpoints.findIndex((b) => b.filePath === filePath && b.line === line);
      if (existing >= 0) {
        s.breakpoints[existing].enabled = !s.breakpoints[existing].enabled;
      } else {
        s.breakpoints.push({
          id: `bp-${Date.now()}`,
          filePath,
          line,
          enabled: true,
          hitCount: 0,
        });
      }
    }),

    addWatch: (expression) => set((s) => {
      if (!s.watchExpressions.find((w) => w.expression === expression)) {
        s.watchExpressions.push({ expression, value: undefined });
      }
    }),

    removeWatch: (expression) => set((s) => {
      s.watchExpressions = s.watchExpressions.filter((w) => w.expression !== expression);
    }),

    addOutput: (text) => set((s) => { s.output.push(text); }),
    clearOutput: () => set((s) => { s.output = []; }),
    setVariables: (variables) => set((s) => { s.variables = variables; }),
    setCallStack: (stack) => set((s) => { s.callStack = stack; }),
  }))
);
