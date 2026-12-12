interface ElectronAPI {
  window: {
    minimize: () => void;
    maximize: () => void;
    close: () => void;
    isMaximized: () => Promise<boolean>;
    onMaximizedChange: (callback: (isMaximized: boolean) => void) => void;
  };

  file: {
    readFile: (filePath: string) => Promise<string>;
    writeFile: (filePath: string, content: string) => Promise<boolean>;
    deleteFile: (filePath: string) => Promise<boolean>;
    readDirectory: (dirPath: string) => Promise<FileEntry[]>;
    createDirectory: (dirPath: string) => Promise<boolean>;
    rename: (oldPath: string, newPath: string) => Promise<boolean>;
    getFileInfo: (filePath: string) => Promise<FileInfo>;
    selectDirectory: () => Promise<string | null>;
    selectFile: () => Promise<string | null>;
    showItemInFolder: (filePath: string) => Promise<boolean>;
    getWorkspaceFiles: (dirPath: string, pattern?: string) => Promise<string[]>;
  };

  dialog: {
    showOpenDialog: (options: any) => Promise<any>;
    showSaveDialog: (options: any) => Promise<any>;
    showMessageBox: (options: any) => Promise<any>;
  };

  shell: {
    openExternal: (url: string) => Promise<boolean>;
    openPath: (filePath: string) => Promise<void>;
  };

  terminal: {
    create: (id: string, shell?: string, cwd?: string) => Promise<string>;
    write: (id: string, data: string) => void;
    resize: (id: string, cols: number, rows: number) => void;
    kill: (id: string) => Promise<boolean>;
    onData: (callback: (id: string, data: string) => void) => void;
    onExit: (callback: (id: string, code: number) => void) => void;
  };

  ai: {
    saveApiKey: (provider: string, key: string) => Promise<boolean>;
    getApiKey: (provider: string) => Promise<string | null>;
    deleteApiKey: (provider: string) => Promise<boolean>;
    hasApiKey: (provider: string) => Promise<boolean>;
    listProviders: () => Promise<string[]>;
  };

  git: {
    init: (path: string) => Promise<string>;
    status: (path: string) => Promise<string>;
    commit: (path: string, message: string) => Promise<string>;
    add: (path: string, files: string[]) => Promise<string>;
    log: (path: string, maxCount?: number) => Promise<string>;
    diff: (path: string, file?: string) => Promise<string>;
    branch: (path: string) => Promise<string>;
    checkout: (path: string, branch: string) => Promise<string>;
    clone: (url: string, destPath: string) => Promise<string>;
    fetch: (path: string) => Promise<string>;
    pull: (path: string) => Promise<string>;
    push: (path: string) => Promise<string>;
  };

  extensions: {
    install: (extensionId: string) => Promise<any>;
    uninstall: (extensionId: string) => Promise<boolean>;
    list: () => Promise<string[]>;
    getInfo: (extensionId: string) => Promise<any>;
    loadLocal: (extPath: string) => Promise<boolean>;
  };

  settings: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<boolean>;
    getAll: () => Promise<Record<string, any>>;
    reset: (key: string) => Promise<boolean>;
    import: (filePath: string) => Promise<boolean>;
    export: (filePath: string) => Promise<boolean>;
  };

  platform: string;
  isDev: boolean;
}

interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  isFile: boolean;
  isSymlink: boolean;
}

interface FileInfo {
  size: number;
  created: string;
  modified: string;
  isDirectory: boolean;
  isFile: boolean;
  extension: string;
  name: string;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
