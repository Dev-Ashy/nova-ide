export interface ExtensionAPI {
  // Workspace & File System
  workspace: {
    getPath: () => string;
    getFiles: (pattern?: string) => Promise<string[]>;
    readFile: (path: string) => Promise<string>;
    writeFile: (path: string, content: string) => Promise<boolean>;
  };

  // Editor
  editor: {
    getActiveFile: () => string | null;
    getContent: () => string;
    setContent: (content: string) => void;
    getSelection: () => string;
    insertText: (text: string, position?: { line: number; column: number }) => void;
    showMessage: (message: string, type?: 'info' | 'warning' | 'error') => void;
  };

  // Terminal
  terminal: {
    create: (name?: string) => string;
    write: (id: string, data: string) => void;
    show: (id: string) => void;
  };

  // AI
  ai: {
    getProvider: () => any;
    chat: (messages: any[], onChunk: (chunk: any) => void) => Promise<void>;
  };

  // UI
  ui: {
    showNotification: (title: string, message?: string, type?: string) => void;
    showCommandPalette: () => void;
    registerCommand: (id: string, label: string, handler: () => void) => void;
    registerView: (id: string, label: string, component: any) => void;
  };

  // Events
  events: {
    onFileOpen: (handler: (path: string) => void) => void;
    onFileSave: (handler: (path: string) => void) => void;
    onEditorChange: (handler: (content: string) => void) => void;
    onTerminalData: (handler: (data: string) => void) => void;
  };

  // Settings
  settings: {
    get: (key: string) => any;
    set: (key: string, value: any) => void;
    onChanged: (handler: (key: string, value: any) => void) => void;
  };

  // Logging
  log: {
    info: (...args: any[]) => void;
    warn: (...args: any[]) => void;
    error: (...args: any[]) => void;
  };
}

export function createExtensionAPI(context: Record<string, any>): ExtensionAPI {
  return {
    workspace: {
      getPath: () => context.workspacePath || '',
      getFiles: async (pattern) => {
        const api = (window as any).electronAPI;
        if (api?.file?.getWorkspaceFiles && context.workspacePath) {
          return api.file.getWorkspaceFiles(context.workspacePath, pattern);
        }
        return [];
      },
      readFile: async (path) => {
        const api = (window as any).electronAPI;
        return api?.file?.readFile(path) || '';
      },
      writeFile: async (path, content) => {
        const api = (window as any).electronAPI;
        return api?.file?.writeFile(path, content) || false;
      },
    },

    editor: {
      getActiveFile: () => context.activeFilePath || null,
      getContent: () => context.editorContent || '',
      setContent: (content) => { context.setEditorContent?.(content); },
      getSelection: () => context.selectedText || '',
      insertText: (text, position) => { context.insertText?.(text, position); },
      showMessage: (message, type = 'info') => {
        const store = require('@app/store/appStore');
        store.useAppStore.getState().addNotification({ title: message, type });
      },
    },

    terminal: {
      create: (name) => {
        const store = require('@terminal/store/terminalStore');
        return store.useTerminalStore.getState().createSession();
      },
      write: (id, data) => {
        const api = (window as any).electronAPI;
        api?.terminal?.write(id, data);
      },
      show: (id) => {
        const store = require('@app/store/appStore');
        store.useAppStore.getState().setActivePanel('terminal');
        const termStore = require('@terminal/store/terminalStore');
        termStore.useTerminalStore.getState().setActiveTerminal(id);
      },
    },

    ai: {
      getProvider: () => {
        const store = require('@ai/store/aiChatStore');
        return store.useAIChatStore.getState().activeProvider;
      },
      chat: async (messages, onChunk) => {
        const store = require('@ai/store/aiChatStore');
        const provider = store.useAIChatStore.getState().activeProvider;
        if (provider) {
          const { createProvider } = require('@ai/providers/providerFactory');
          const instance = createProvider(provider);
          if (instance) {
            await instance.chat(messages, onChunk);
          }
        }
      },
    },

    ui: {
      showNotification: (title, message, type = 'info') => {
        const store = require('@app/store/appStore');
        store.useAppStore.getState().addNotification({ title, message, type: type as any });
      },
      showCommandPalette: () => {
        const store = require('@app/store/appStore');
        store.useAppStore.getState().toggleCommandPalette();
      },
      registerCommand: (id, label, handler) => {
        context.commands = context.commands || {};
        context.commands[id] = { label, handler };
      },
      registerView: (id, label, component) => {
        context.views = context.views || {};
        context.views[id] = { label, component };
      },
    },

    events: {
      onFileOpen: (handler) => { context.onFileOpen = handler; },
      onFileSave: (handler) => { context.onFileSave = handler; },
      onEditorChange: (handler) => { context.onEditorChange = handler; },
      onTerminalData: (handler) => { context.onTerminalData = handler; },
    },

    settings: {
      get: (key) => {
        const store = require('@settings/store/settingsStore');
        return (store.useSettingsStore.getState().settings as any)[key];
      },
      set: (key, value) => {
        const store = require('@settings/store/settingsStore');
        store.useSettingsStore.getState().updateSettings({ [key]: value });
      },
      onChanged: (handler) => { context.onSettingsChanged = handler; },
    },

    log: {
      info: (...args) => console.log('[Extension]', ...args),
      warn: (...args) => console.warn('[Extension]', ...args),
      error: (...args) => console.error('[Extension]', ...args),
    },
  };
}
