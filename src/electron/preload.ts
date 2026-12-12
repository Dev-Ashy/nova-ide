import { contextBridge, ipcRenderer } from 'electron';

const electronAPI = {
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
    onMaximizedChange: (callback: (isMaximized: boolean) => void) => {
      ipcRenderer.on('window:maximized-changed', (_event, isMaximized) => callback(isMaximized));
    },
  },

  file: {
    readFile: (filePath: string) => ipcRenderer.invoke('file:read', filePath),
    writeFile: (filePath: string, content: string) => ipcRenderer.invoke('file:write', filePath, content),
    deleteFile: (filePath: string) => ipcRenderer.invoke('file:delete', filePath),
    readDirectory: (dirPath: string) => ipcRenderer.invoke('file:readDir', dirPath),
    createDirectory: (dirPath: string) => ipcRenderer.invoke('file:createDir', dirPath),
    rename: (oldPath: string, newPath: string) => ipcRenderer.invoke('file:rename', oldPath, newPath),
    getFileInfo: (filePath: string) => ipcRenderer.invoke('file:getInfo', filePath),
    selectDirectory: () => ipcRenderer.invoke('file:selectDir'),
    selectFile: () => ipcRenderer.invoke('file:selectFile'),
    showItemInFolder: (filePath: string) => ipcRenderer.invoke('file:showItem', filePath),
    getWorkspaceFiles: (dirPath: string, pattern?: string) => ipcRenderer.invoke('file:getWorkspaceFiles', dirPath, pattern),
  },

  dialog: {
    showOpenDialog: (options: any) => ipcRenderer.invoke('dialog:open', options),
    showSaveDialog: (options: any) => ipcRenderer.invoke('dialog:save', options),
    showMessageBox: (options: any) => ipcRenderer.invoke('dialog:message', options),
  },

  shell: {
    openExternal: (url: string) => ipcRenderer.invoke('shell:open', url),
    openPath: (filePath: string) => ipcRenderer.invoke('shell:openPath', filePath),
  },

  terminal: {
    create: (id: string, shell?: string, cwd?: string) => ipcRenderer.invoke('terminal:create', id, shell, cwd),
    write: (id: string, data: string) => ipcRenderer.send('terminal:write', id, data),
    resize: (id: string, cols: number, rows: number) => ipcRenderer.send('terminal:resize', id, cols, rows),
    kill: (id: string) => ipcRenderer.invoke('terminal:kill', id),
    onData: (callback: (id: string, data: string) => void) => {
      ipcRenderer.on('terminal:data', (_event, id, data) => callback(id, data));
    },
    onExit: (callback: (id: string, code: number) => void) => {
      ipcRenderer.on('terminal:exit', (_event, id, code) => callback(id, code));
    },
  },

  ai: {
    saveApiKey: (provider: string, key: string) => ipcRenderer.invoke('ai:saveKey', provider, key),
    getApiKey: (provider: string) => ipcRenderer.invoke('ai:getKey', provider),
    deleteApiKey: (provider: string) => ipcRenderer.invoke('ai:deleteKey', provider),
    hasApiKey: (provider: string) => ipcRenderer.invoke('ai:hasKey', provider),
    listProviders: () => ipcRenderer.invoke('ai:listProviders'),
  },

  git: {
    init: (path: string) => ipcRenderer.invoke('git:init', path),
    status: (path: string) => ipcRenderer.invoke('git:status', path),
    commit: (path: string, message: string) => ipcRenderer.invoke('git:commit', path, message),
    add: (path: string, files: string[]) => ipcRenderer.invoke('git:add', path, files),
    log: (path: string, maxCount?: number) => ipcRenderer.invoke('git:log', path, maxCount),
    diff: (path: string, file?: string) => ipcRenderer.invoke('git:diff', path, file),
    branch: (path: string) => ipcRenderer.invoke('git:branch', path),
    checkout: (path: string, branch: string) => ipcRenderer.invoke('git:checkout', path, branch),
    clone: (url: string, destPath: string) => ipcRenderer.invoke('git:clone', url, destPath),
    fetch: (path: string) => ipcRenderer.invoke('git:fetch', path),
    pull: (path: string) => ipcRenderer.invoke('git:pull', path),
    push: (path: string) => ipcRenderer.invoke('git:push', path),
  },

  extensions: {
    install: (extensionId: string) => ipcRenderer.invoke('ext:install', extensionId),
    uninstall: (extensionId: string) => ipcRenderer.invoke('ext:uninstall', extensionId),
    list: () => ipcRenderer.invoke('ext:list'),
    getInfo: (extensionId: string) => ipcRenderer.invoke('ext:getInfo', extensionId),
    loadLocal: (extPath: string) => ipcRenderer.invoke('ext:loadLocal', extPath),
  },

  settings: {
    get: (key: string) => ipcRenderer.invoke('settings:get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('settings:set', key, value),
    getAll: () => ipcRenderer.invoke('settings:getAll'),
    reset: (key: string) => ipcRenderer.invoke('settings:reset', key),
    import: (filePath: string) => ipcRenderer.invoke('settings:import', filePath),
    export: (filePath: string) => ipcRenderer.invoke('settings:export', filePath),
  },

  platform: process.platform,
  isDev,
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
