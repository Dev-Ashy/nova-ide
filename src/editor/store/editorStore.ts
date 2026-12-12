import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { EditorTab } from '@shared/types';

interface EditorState {
  tabs: EditorTab[];
  activeFile: EditorTab | null;
  activeFilePath: string | null;
  splitViews: { id: string; tabs: string[]; activeTab: string | null }[];
  showMinimap: boolean;
  showLineNumbers: boolean;

  openFile: (filePath: string) => Promise<void>;
  closeFile: (filePath: string) => void;
  setActiveFile: (filePath: string) => void;
  updateContent: (filePath: string, content: string) => void;
  markSaved: (filePath: string) => void;
  setCursorPosition: (filePath: string, line: number, column: number) => void;
  setScrollPosition: (filePath: string, top: number, left: number) => void;
  toggleMinimap: () => void;
  toggleLineNumbers: () => void;
  getLanguage: (filePath: string) => string;
  closeAll: () => void;
  closeOthers: (filePath: string) => void;
}

function getLanguageFromPath(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    ts: 'typescript', tsx: 'typescriptreact', js: 'javascript', jsx: 'javascriptreact',
    json: 'json', md: 'markdown', py: 'python', rs: 'rust', go: 'go',
    css: 'css', scss: 'scss', html: 'html', xml: 'xml', yaml: 'yaml', yml: 'yaml',
    sql: 'sql', sh: 'shell', bash: 'shell', c: 'c', cpp: 'cpp', h: 'c',
    java: 'java', rb: 'ruby', php: 'php', swift: 'swift', kt: 'kotlin',
    dart: 'dart', vue: 'vue', svelte: 'svelte', graphql: 'graphql',
  };
  return langMap[ext || ''] || 'plaintext';
}

let tabCounter = 0;

export const useEditorStore = create<EditorState>()(
  immer((set, get) => ({
    tabs: [],
    activeFile: null,
    activeFilePath: null,
    splitViews: [{ id: 'main', tabs: [], activeTab: null }],
    showMinimap: true,
    showLineNumbers: true,

    openFile: async (filePath) => {
      const state = get();
      const existing = state.tabs.find((t) => t.filePath === filePath);
      if (existing) {
        set((s) => {
          s.activeFilePath = filePath;
          s.activeFile = existing;
        });
        return;
      }

      const api = (window as any).electronAPI;
      let content = '';
      let fileName = filePath.split('\\').pop() || filePath.split('/').pop() || 'untitled';
      try {
        if (api?.file?.readFile) {
          content = await api.file.readFile(filePath);
        }
      } catch {
        content = '';
      }

      const tab: EditorTab = {
        id: `tab-${++tabCounter}`,
        filePath,
        fileName,
        language: getLanguageFromPath(filePath),
        content,
        savedContent: content,
        isDirty: false,
        cursorPosition: { line: 1, column: 1 },
        scrollPosition: { top: 0, left: 0 },
        pinned: false,
        lastActive: Date.now(),
      };

      set((s) => {
        s.tabs.push(tab);
        s.activeFilePath = filePath;
        s.activeFile = tab;
      });
    },

    closeFile: (filePath) => set((s) => {
      const idx = s.tabs.findIndex((t) => t.filePath === filePath);
      if (idx < 0) return;

      s.tabs.splice(idx, 1);
      if (s.activeFilePath === filePath) {
        if (s.tabs.length > 0) {
          const newIdx = Math.min(idx, s.tabs.length - 1);
          s.activeFilePath = s.tabs[newIdx].filePath;
          s.activeFile = s.tabs[newIdx];
        } else {
          s.activeFilePath = null;
          s.activeFile = null;
        }
      }
    }),

    setActiveFile: (filePath) => set((s) => {
      const tab = s.tabs.find((t) => t.filePath === filePath);
      if (tab) {
        s.activeFilePath = filePath;
        s.activeFile = tab;
      }
    }),

    updateContent: (filePath, content) => set((s) => {
      const tab = s.tabs.find((t) => t.filePath === filePath);
      if (tab) {
        tab.content = content;
        tab.isDirty = content !== tab.savedContent;
        tab.lastActive = Date.now();
      }
    }),

    markSaved: (filePath) => set((s) => {
      const tab = s.tabs.find((t) => t.filePath === filePath);
      if (tab) {
        tab.savedContent = tab.content;
        tab.isDirty = false;
      }
    }),

    setCursorPosition: (filePath, line, column) => set((s) => {
      const tab = s.tabs.find((t) => t.filePath === filePath);
      if (tab) tab.cursorPosition = { line, column };
    }),

    setScrollPosition: (filePath, top, left) => set((s) => {
      const tab = s.tabs.find((t) => t.filePath === filePath);
      if (tab) tab.scrollPosition = { top, left };
    }),

    toggleMinimap: () => set((s) => { s.showMinimap = !s.showMinimap; }),
    toggleLineNumbers: () => set((s) => { s.showLineNumbers = !s.showLineNumbers; }),

    getLanguage: (filePath) => getLanguageFromPath(filePath),

    closeAll: () => set((s) => {
      s.tabs = [];
      s.activeFilePath = null;
      s.activeFile = null;
    }),

    closeOthers: (filePath) => set((s) => {
      s.tabs = s.tabs.filter((t) => t.filePath === filePath);
    }),
  }))
);
