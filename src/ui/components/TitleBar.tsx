import React, { useState, useEffect } from 'react';
import { Terminal, PanelLeft, Cog, Puzzle, Search, GitBranch, Users } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';
import { useSettingsStore } from '@settings/store/settingsStore';

export function TitleBar() {
  const { isMaximized, toggleCommandPalette, toggleSettings, toggleExtensions, setActiveSidebar, activeSidebar } = useAppStore();
  const { fontSize } = useSettingsStore();
  const [isMax, setIsMax] = useState(false);

  useEffect(() => {
    const api = (window as any).electronAPI;
    if (api?.window?.isMaximized) {
      api.window.isMaximized().then(setIsMax);
    }
  }, []);

  const handleMinimize = () => (window as any).electronAPI?.window?.minimize();
  const handleMaximize = () => (window as any).electronAPI?.window?.maximize();
  const handleClose = () => (window as any).electronAPI?.window?.close();

  return (
    <div
      className="flex items-center h-10 bg-[var(--titlebar-bg)] border-b border-[var(--border-primary)] select-none"
      style={{ fontSize: `${fontSize - 2}px` }}
    >
      <div className="flex items-center gap-1 px-3 window-handle flex-1" style={{ WebkitAppRegion: 'drag' } as any}>
        <div className="flex items-center gap-1.5 mr-3">
          <div className="w-3 h-3 rounded-full bg-accent-red cursor-pointer" onClick={handleClose} style={{ WebkitAppRegion: 'no-drag' } as any} />
          <div className="w-3 h-3 rounded-full bg-accent-yellow cursor-pointer" onClick={handleMinimize} style={{ WebkitAppRegion: 'no-drag' } as any} />
          <div className="w-3 h-3 rounded-full bg-accent-green cursor-pointer" onClick={handleMaximize} style={{ WebkitAppRegion: 'no-drag' } as any} />
        </div>
        <span className="text-xs font-semibold text-gradient tracking-wider">NOVA IDE</span>
      </div>

      <div className="flex items-center gap-0.5 px-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button onClick={() => setActiveSidebar('explorer')} className={`icon-button ${activeSidebar === 'explorer' ? 'text-primary bg-primary/10' : ''}`} title="Explorer">
          <PanelLeft size={16} />
        </button>
        <button onClick={() => setActiveSidebar('search')} className={`icon-button ${activeSidebar === 'search' ? 'text-primary bg-primary/10' : ''}`} title="Search">
          <Search size={16} />
        </button>
        <button onClick={() => setActiveSidebar('git')} className={`icon-button ${activeSidebar === 'git' ? 'text-primary bg-primary/10' : ''}`} title="Source Control">
          <GitBranch size={16} />
        </button>
        <button onClick={() => setActiveSidebar('extensions')} className={`icon-button ${activeSidebar === 'extensions' ? 'text-primary bg-primary/10' : ''}`} title="Extensions">
          <Puzzle size={16} />
        </button>
        <div className="w-px h-5 bg-border-primary mx-1" />
        <button onClick={toggleCommandPalette} className="icon-button" title="Command Palette">
          <Terminal size={16} />
        </button>
        <button onClick={toggleSettings} className="icon-button" title="Settings">
          <Cog size={16} />
        </button>
      </div>
    </div>
  );
}
