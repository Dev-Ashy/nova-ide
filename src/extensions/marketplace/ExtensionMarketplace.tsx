import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Download, Trash2, Puzzle, RefreshCw, FolderOpen, Check, ExternalLink } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';
import { extensionLoader } from '../sdk/extensionLoader';

export function ExtensionMarketplace() {
  const { showExtensions, toggleExtensions } = useAppStore();
  const [installedExtensions, setInstalledExtensions] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (showExtensions) {
      loadExtensions();
    }
  }, [showExtensions]);

  const loadExtensions = async () => {
    setLoading(true);
    const api = (window as any).electronAPI;
    if (api?.extensions?.list) {
      const list = await api.extensions.list();
      setInstalledExtensions(list);
    }
    setLoading(false);
  };

  const handleInstallLocal = async () => {
    const api = (window as any).electronAPI;
    if (api?.file?.selectDirectory) {
      const dir = await api.file.selectDirectory();
      if (dir) {
        await api.extensions.loadLocal(dir);
        await loadExtensions();
      }
    }
  };

  if (!showExtensions) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        onClick={toggleExtensions}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-[700px] h-[500px] glass-panel flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-glass-border">
            <div className="flex items-center gap-2">
              <Puzzle size={16} className="text-primary" />
              <span className="text-sm font-semibold">Extensions</span>
            </div>
            <button onClick={toggleExtensions} className="icon-button">
              <X size={16} />
            </button>
          </div>

          <div className="p-3 border-b border-glass-border">
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 glass-input px-2 py-1">
                <Search size={14} className="text-gray-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search installed extensions..."
                  className="flex-1 bg-transparent outline-none text-xs text-gray-200"
                />
              </div>
              <button onClick={handleInstallLocal} className="glass-button flex items-center gap-1 text-xs" title="Install from local folder">
                <FolderOpen size={14} />
                Install Local
              </button>
              <button onClick={loadExtensions} className="icon-button" title="Refresh">
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {installedExtensions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Puzzle size={40} className="text-gray-700 mb-3" />
                <p className="text-sm text-gray-500">No extensions installed</p>
                <p className="text-xs text-gray-700 mt-1">Click "Install Local" to load an extension from your filesystem</p>
              </div>
            ) : (
              <div className="space-y-2">
                {installedExtensions.map((ext: any, i: number) => (
                  <div key={ext.id || i} className="glass-card p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Puzzle size={16} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-200">{ext.name}</span>
                        <span className="text-[10px] text-gray-500">{ext.version}</span>
                        {ext.isBuiltin && <span className="badge-info">built-in</span>}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {ext.publisher && `${ext.publisher} · `}
                        {ext.description}
                      </p>
                    </div>
                    <button className="icon-button text-accent-red hover:bg-accent-red/10">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
