import { ipcMain, dialog, shell } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { spawn, exec } from 'child_process';
import { randomUUID } from 'crypto';

const terminals = new Map<string, any>();
const apiKeyStore = new Map<string, string>();

export function setupIpcHandlers(): void {
  setupFileHandlers();
  setupDialogHandlers();
  setupShellHandlers();
  setupTerminalHandlers();
  setupApiKeyHandlers();
  setupGitHandlers();
  setupExtensionHandlers();
  setupSettingsHandlers();
}

function setupFileHandlers(): void {
  ipcMain.handle('file:read', async (_event, filePath: string) => {
    return fs.readFileSync(filePath, 'utf-8');
  });

  ipcMain.handle('file:write', async (_event, filePath: string, content: string) => {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, content, 'utf-8');
    return true;
  });

  ipcMain.handle('file:delete', async (_event, filePath: string) => {
    fs.rmSync(filePath, { recursive: true, force: true });
    return true;
  });

  ipcMain.handle('file:readDir', async (_event, dirPath: string) => {
    return fs.readdirSync(dirPath, { withFileTypes: true }).map((entry) => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
      isFile: entry.isFile(),
      isSymlink: entry.isSymbolicLink(),
      path: path.join(dirPath, entry.name),
    }));
  });

  ipcMain.handle('file:createDir', async (_event, dirPath: string) => {
    fs.mkdirSync(dirPath, { recursive: true });
    return true;
  });

  ipcMain.handle('file:rename', async (_event, oldPath: string, newPath: string) => {
    fs.renameSync(oldPath, newPath);
    return true;
  });

  ipcMain.handle('file:getInfo', async (_event, filePath: string) => {
    const stats = fs.statSync(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isDirectory: stats.isDirectory(),
      isFile: stats.isFile(),
      extension: path.extname(filePath),
      name: path.basename(filePath),
    };
  });

  ipcMain.handle('file:selectDir', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('file:selectFile', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openFile'] });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('file:showItem', async (_event, filePath: string) => {
    shell.showItemInFolder(filePath);
    return true;
  });

  ipcMain.handle('file:getWorkspaceFiles', async (_event, dirPath: string, pattern?: string) => {
    const files: string[] = [];
    function walk(dir: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          walk(fullPath);
        } else if (entry.isFile()) {
          if (!pattern || entry.name.includes(pattern)) {
            files.push(fullPath);
          }
        }
      }
    }
    walk(dirPath);
    return files;
  });
}

function setupDialogHandlers(): void {
  ipcMain.handle('dialog:open', async (_event, options) => {
    const result = await dialog.showOpenDialog(options);
    return result;
  });
  ipcMain.handle('dialog:save', async (_event, options) => {
    const result = await dialog.showSaveDialog(options);
    return result;
  });
  ipcMain.handle('dialog:message', async (_event, options) => {
    const result = await dialog.showMessageBox(options);
    return result;
  });
}

function setupShellHandlers(): void {
  ipcMain.handle('shell:open', async (_event, url: string) => {
    shell.openExternal(url);
    return true;
  });
  ipcMain.handle('shell:openPath', async (_event, filePath: string) => {
    shell.openPath(filePath);
    return true;
  });
}

function setupTerminalHandlers(): void {
  ipcMain.handle('terminal:create', async (_event, id: string, shellPath?: string, cwd?: string) => {
    const shell = shellPath || (process.platform === 'win32' ? 'powershell.exe' : process.platform === 'darwin' ? 'zsh' : 'bash');
    const cwdPath = cwd || process.cwd();

    const term = spawn(shell, [], {
      cwd: cwdPath,
      env: { ...process.env, TERM: 'xterm-256color' },
      windowsHide: true,
    });

    term.stdout.on('data', (data: Buffer) => {
      globalThis.__electronWindow?.webContents.send('terminal:data', id, data.toString());
    });
    term.stderr.on('data', (data: Buffer) => {
      globalThis.__electronWindow?.webContents.send('terminal:data', id, data.toString());
    });
    term.on('exit', (code: number | null) => {
      globalThis.__electronWindow?.webContents.send('terminal:exit', id, code ?? 0);
      terminals.delete(id);
    });

    terminals.set(id, { process: term, shell, cwd: cwdPath });
    return id;
  });

  ipcMain.on('terminal:write', (_event, id: string, data: string) => {
    const term = terminals.get(id);
    if (term) {
      term.process.stdin.write(data);
    }
  });

  ipcMain.on('terminal:resize', (_event, id: string, cols: number, rows: number) => {
    const term = terminals.get(id);
    if (term && term.process.stdout) {
      try {
        term.process.stdout.setWindowSize?.(rows, cols);
      } catch {}
    }
  });

  ipcMain.handle('terminal:kill', async (_event, id: string) => {
    const term = terminals.get(id);
    if (term) {
      term.process.kill();
      terminals.delete(id);
    }
    return true;
  });
}

function setupApiKeyHandlers(): void {
  ipcMain.handle('ai:saveKey', async (_event, provider: string, key: string) => {
    apiKeyStore.set(provider, key);
    return true;
  });
  ipcMain.handle('ai:getKey', async (_event, provider: string) => {
    return apiKeyStore.get(provider) || null;
  });
  ipcMain.handle('ai:deleteKey', async (_event, provider: string) => {
    apiKeyStore.delete(provider);
    return true;
  });
  ipcMain.handle('ai:hasKey', async (_event, provider: string) => {
    return apiKeyStore.has(provider);
  });
  ipcMain.handle('ai:listProviders', async () => {
    return Array.from(apiKeyStore.keys());
  });
}

function setupGitHandlers(): void {
  const runGit = (cwd: string, args: string[]): Promise<string> => {
    return new Promise((resolve, reject) => {
      exec(`git ${args.join(' ')}`, { cwd }, (err, stdout, stderr) => {
        if (err) reject(stderr.trim());
        else resolve(stdout.trim());
      });
    });
  };

  ipcMain.handle('git:init', async (_event, repoPath: string) => runGit(repoPath, ['init']));
  ipcMain.handle('git:status', async (_event, repoPath: string) => runGit(repoPath, ['status', '--porcelain']));
  ipcMain.handle('git:commit', async (_event, repoPath: string, message: string) => runGit(repoPath, ['commit', '-m', `"${message}"`]));
  ipcMain.handle('git:add', async (_event, repoPath: string, files: string[]) => runGit(repoPath, ['add', ...files]));
  ipcMain.handle('git:log', async (_event, repoPath: string, maxCount = 10) => runGit(repoPath, ['log', `--max-count=${maxCount}`, '--oneline', '--pretty=format:%h|%an|%ar|%s']));
  ipcMain.handle('git:diff', async (_event, repoPath: string, file?: string) => {
    const args = ['diff', '--no-color'];
    if (file) args.push(file);
    return runGit(repoPath, args);
  });
  ipcMain.handle('git:branch', async (_event, repoPath: string) => runGit(repoPath, ['branch', '--list']));
  ipcMain.handle('git:checkout', async (_event, repoPath: string, branch: string) => runGit(repoPath, ['checkout', branch]));
  ipcMain.handle('git:clone', async (_event, url: string, destPath: string) => runGit(process.cwd(), ['clone', url, destPath]));
  ipcMain.handle('git:fetch', async (_event, repoPath: string) => runGit(repoPath, ['fetch']));
  ipcMain.handle('git:pull', async (_event, repoPath: string) => runGit(repoPath, ['pull']));
  ipcMain.handle('git:push', async (_event, repoPath: string) => runGit(repoPath, ['push']));
}

function setupExtensionHandlers(): void {
  const extensionsDir = path.join(process.cwd(), 'extensions');
  if (!fs.existsSync(extensionsDir)) fs.mkdirSync(extensionsDir, { recursive: true });

  ipcMain.handle('ext:install', async (_event, extensionId: string) => {
    return { success: true, id: extensionId };
  });

  ipcMain.handle('ext:uninstall', async (_event, extensionId: string) => {
    const extPath = path.join(extensionsDir, extensionId);
    if (fs.existsSync(extPath)) fs.rmSync(extPath, { recursive: true });
    return true;
  });

  ipcMain.handle('ext:list', async () => {
    if (!fs.existsSync(extensionsDir)) return [];
    return fs.readdirSync(extensionsDir).filter((f) => {
      const p = path.join(extensionsDir, f);
      return fs.statSync(p).isDirectory() && fs.existsSync(path.join(p, 'package.json'));
    });
  });

  ipcMain.handle('ext:getInfo', async (_event, extensionId: string) => {
    const pkgPath = path.join(extensionsDir, extensionId, 'package.json');
    if (fs.existsSync(pkgPath)) {
      return JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    }
    return null;
  });

  ipcMain.handle('ext:loadLocal', async (_event, extPath: string) => {
    const target = path.join(extensionsDir, path.basename(extPath));
    if (!fs.existsSync(target)) {
      fs.cpSync(extPath, target, { recursive: true });
    }
    return true;
  });
}

function setupSettingsHandlers(): void {
  const settingsPath = path.join(process.cwd(), 'nova-settings.json');

  const loadSettings = (): Record<string, any> => {
    try {
      if (fs.existsSync(settingsPath)) {
        return JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      }
    } catch {}
    return {};
  };

  const saveSettings = (settings: Record<string, any>): void => {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8');
  };

  ipcMain.handle('settings:get', async (_event, key: string) => {
    const settings = loadSettings();
    return key in settings ? settings[key] : undefined;
  });

  ipcMain.handle('settings:set', async (_event, key: string, value: any) => {
    const settings = loadSettings();
    settings[key] = value;
    saveSettings(settings);
    return true;
  });

  ipcMain.handle('settings:getAll', async () => loadSettings());

  ipcMain.handle('settings:reset', async (_event, key: string) => {
    const settings = loadSettings();
    delete settings[key];
    saveSettings(settings);
    return true;
  });

  ipcMain.handle('settings:import', async (_event, filePath: string) => {
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      saveSettings(data);
      return true;
    }
    return false;
  });

  ipcMain.handle('settings:export', async (_event, filePath: string) => {
    const settings = loadSettings();
    fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), 'utf-8');
    return true;
  });
}
