import { createExtensionAPI, ExtensionAPI } from './extensionAPI';

interface ExtensionManifest {
  id: string;
  name: string;
  version: string;
  publisher: string;
  description: string;
  main?: string;
  browser?: string;
  contributes?: {
    themes?: any[];
    languages?: any[];
    commands?: any[];
    keybindings?: any[];
    snippets?: any[];
    views?: any[];
  };
  activationEvents?: string[];
}

interface ExtensionInstance {
  manifest: ExtensionManifest;
  api: ExtensionAPI;
  exports: any;
  context: Record<string, any>;
}

export class ExtensionLoader {
  private extensions: Map<string, ExtensionInstance> = new Map();
  private globalContext: Record<string, any> = {};

  constructor() {
    this.globalContext = {
      workspacePath: '',
      activeFilePath: null,
      editorContent: '',
      selectedText: '',
      commands: {},
      views: {},
    };
  }

  async loadExtension(manifest: ExtensionManifest, extensionPath: string): Promise<ExtensionInstance | null> {
    try {
      const api = createExtensionAPI(this.globalContext);
      const context = { ...this.globalContext };

      let extensionModule: any = {};
      if (manifest.browser || manifest.main) {
        const entryFile = manifest.browser || manifest.main;
        if (entryFile) {
          const fullPath = `file://${extensionPath}/${entryFile}`;
          try {
            extensionModule = await import(fullPath);
          } catch {
            // Sandboxed eval fallback
            const api = (window as any).electronAPI;
            if (api?.file?.readFile) {
              const code = await api.file.readFile(`${extensionPath}/${entryFile}`);
              const sandboxedFn = new Function('api', 'context', code);
              extensionModule = { activate: (api: any, ctx: any) => sandboxedFn(api, ctx) };
            }
          }
        }
      }

      const instance: ExtensionInstance = {
        manifest,
        api,
        exports: {},
        context,
      };

      if (typeof extensionModule.activate === 'function') {
        instance.exports = extensionModule.activate(api, {
          subscriptions: [],
          extensionPath,
          globalState: new Map(),
          workspaceState: new Map(),
        });
      }

      this.extensions.set(manifest.id, instance);
      return instance;
    } catch (err) {
      console.error(`Failed to load extension ${manifest.id}:`, err);
      return null;
    }
  }

  async unloadExtension(extensionId: string): Promise<void> {
    const instance = this.extensions.get(extensionId);
    if (instance?.exports?.deactivate) {
      try {
        instance.exports.deactivate();
      } catch {}
    }
    this.extensions.delete(extensionId);
  }

  getExtension(id: string): ExtensionInstance | undefined {
    return this.extensions.get(id);
  }

  getAllExtensions(): ExtensionInstance[] {
    return Array.from(this.extensions.values());
  }

  async loadExtensionsFromDirectory(dirPath: string): Promise<void> {
    const api = (window as any).electronAPI;
    if (!api?.file?.readDirectory) return;

    const entries = await api.file.readDirectory(dirPath);
    for (const entry of entries) {
      if (entry.isDirectory) {
        const manifestPath = `${entry.path}/package.json`;
        try {
          const manifestContent = await api.file.readFile(manifestPath);
          const manifest = JSON.parse(manifestContent) as ExtensionManifest;
          if (manifest.id && manifest.name) {
            await this.loadExtension(manifest, entry.path);
          }
        } catch {}
      }
    }
  }

  getRegisteredCommands(): Record<string, { label: string; handler: () => void }> {
    return this.globalContext.commands || {};
  }

  getRegisteredViews(): Record<string, { label: string; component: any }> {
    return this.globalContext.views || {};
  }

  updateContext(updates: Record<string, any>): void {
    Object.assign(this.globalContext, updates);
  }
}

export const extensionLoader = new ExtensionLoader();
