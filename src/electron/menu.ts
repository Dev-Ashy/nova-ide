import { app, Menu, BrowserWindow, MenuItemConstructorOptions } from 'electron';

export function createMenu(): void {
  const isMac = process.platform === 'darwin';

  const template: MenuItemConstructorOptions[] = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' as const },
              { type: 'separator' as const },
              { role: 'services' as const },
              { type: 'separator' as const },
              { role: 'hide' as const },
              { role: 'hideOthers' as const },
              { role: 'unhide' as const },
              { type: 'separator' as const },
              { role: 'quit' as const },
            ],
          } as MenuItemConstructorOptions,
        ]
      : []),
    {
      label: 'File',
      submenu: [
        { label: 'New File', accelerator: 'CmdOrCtrl+N', click: () => sendToWindow('command:newFile') },
        { label: 'New Window', accelerator: 'CmdOrCtrl+Shift+N', click: () => sendToWindow('command:newWindow') },
        { label: 'Open File...', accelerator: 'CmdOrCtrl+O', click: () => sendToWindow('command:openFile') },
        { label: 'Open Folder...', accelerator: 'CmdOrCtrl+K,CmdOrCtrl+O', click: () => sendToWindow('command:openFolder') },
        { type: 'separator' },
        { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => sendToWindow('command:saveFile') },
        { label: 'Save As...', accelerator: 'CmdOrCtrl+Shift+S', click: () => sendToWindow('command:saveFileAs') },
        { label: 'Save All', accelerator: 'CmdOrCtrl+Alt+S', click: () => sendToWindow('command:saveAllFiles') },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { label: 'Command Palette...', accelerator: 'CmdOrCtrl+Shift+P', click: () => sendToWindow('command:togglePalette') },
        { type: 'separator' },
        { label: 'Explorer', accelerator: 'CmdOrCtrl+Shift+E', click: () => sendToWindow('view:toggleExplorer') },
        { label: 'Search', accelerator: 'CmdOrCtrl+Shift+F', click: () => sendToWindow('view:toggleSearch') },
        { label: 'Source Control', accelerator: 'CmdOrCtrl+Shift+G', click: () => sendToWindow('view:toggleGit') },
        { label: 'Extensions', accelerator: 'CmdOrCtrl+Shift+X', click: () => sendToWindow('view:toggleExtensions') },
        { type: 'separator' },
        { label: 'Terminal', accelerator: 'CmdOrCtrl+`', click: () => sendToWindow('view:toggleTerminal') },
        { label: 'AI Chat', accelerator: 'CmdOrCtrl+Shift+I', click: () => sendToWindow('view:toggleAIChat') },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { label: 'Toggle Developer Tools', accelerator: 'F12', click: () => {
          const win = BrowserWindow.getFocusedWindow();
          win?.webContents.toggleDevTools();
        }},
      ],
    },
    {
      label: 'Run',
      submenu: [
        { label: 'Start Debugging', accelerator: 'F5', click: () => sendToWindow('debug:start') },
        { label: 'Run Without Debugging', accelerator: 'Ctrl+F5', click: () => sendToWindow('debug:runWithoutDebug') },
        { label: 'Stop Debugging', accelerator: 'Shift+F5', click: () => sendToWindow('debug:stop') },
        { type: 'separator' },
        { label: 'Toggle Breakpoint', accelerator: 'F9', click: () => sendToWindow('debug:toggleBreakpoint') },
        { label: 'Step Over', accelerator: 'F10', click: () => sendToWindow('debug:stepOver') },
        { label: 'Step Into', accelerator: 'F11', click: () => sendToWindow('debug:stepInto') },
        { label: 'Step Out', accelerator: 'Shift+F11', click: () => sendToWindow('debug:stepOut') },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'About Nova IDE', click: () => sendToWindow('help:about') },
        { label: 'Documentation', click: () => sendToWindow('help:docs') },
        { label: 'Report Issue', click: () => sendToWindow('help:reportIssue') },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function sendToWindow(command: string): void {
  const win = BrowserWindow.getFocusedWindow();
  if (win) {
    win.webContents.send('menu:command', command);
  }
}
