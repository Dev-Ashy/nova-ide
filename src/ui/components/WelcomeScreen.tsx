import React from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, FileCode, GitClone, Sparkles } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';

export function WelcomeScreen() {
  const { setWorkspace } = useAppStore();

  const handleOpenFolder = async () => {
    const api = (window as any).electronAPI;
    if (api?.file?.selectDirectory) {
      const dir = await api.file.selectDirectory();
      if (dir) {
        setWorkspace({ path: dir, name: dir.split('\\').pop() || dir, folders: [dir] });
      }
    }
  };

  const handleNewFile = () => {
    // Open new untitled file
    useAppStore.getState().setWorkspace({ path: '', name: 'Untitled', folders: [] });
  };

  const handleCloneRepo = () => {
    // Open clone dialog
  };

  const recentProjects = [];

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[var(--bg-primary)] relative overflow-hidden">
      <div className="matrix-bg" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center gap-8 z-10"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center shadow-lg glow-primary">
            <Sparkles size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gradient tracking-tight">NOVA IDE</h1>
            <p className="text-sm text-gray-500 mt-1">Modern AI-Powered Development Environment</p>
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={handleOpenFolder} className="glass-button-primary flex items-center gap-2 px-6 py-3 text-base">
            <FolderOpen size={18} />
            Open Folder
          </button>
          <button onClick={handleNewFile} className="glass-button flex items-center gap-2 px-6 py-3 text-base">
            <FileCode size={18} />
            New File
          </button>
          <button onClick={handleCloneRepo} className="glass-button flex items-center gap-2 px-6 py-3 text-base">
            <GitClone size={18} />
            Clone Repository
          </button>
        </div>

        {recentProjects.length > 0 && (
          <div className="w-full max-w-md">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Recent Projects</h3>
            <div className="flex flex-col gap-2">
              {recentProjects.map((project, i) => (
                <button key={i} className="glass-card flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-300/50 transition-colors">
                  <FolderOpen size={16} className="text-primary" />
                  <div>
                    <div className="text-sm text-gray-200">Project Name</div>
                    <div className="text-xs text-gray-500">C:/path/to/project</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-6 text-xs text-gray-600">
          <span>v1.0.0-alpha</span>
          <span>•</span>
          <span>Electron + React</span>
          <span>•</span>
          <span>Monaco Editor</span>
        </div>
      </motion.div>
    </div>
  );
}
