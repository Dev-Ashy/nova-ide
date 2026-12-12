import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Command, File, GitBranch, Settings, Terminal, Sparkles, Puzzle, Bug } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';

interface CommandItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  action: () => void;
}

export function CommandPalette() {
  const { showCommandPalette, toggleCommandPalette } = useAppStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showCommandPalette) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [showCommandPalette]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleCommandPalette();
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((i) => Math.min(i + 1, filteredCommands.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex((i) => Math.max(i - 1, 0)); }
      if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showCommandPalette, query, selectedIndex]);

  const commands: CommandItem[] = [
    { id: 'open-file', label: 'Open File', description: 'Open a file in the editor', icon: <File size={14} />, category: 'File', action: () => {} },
    { id: 'open-folder', label: 'Open Folder', description: 'Open a workspace folder', icon: <File size={14} />, category: 'File', action: () => {} },
    { id: 'save-file', label: 'Save File', description: 'Save the current file', icon: <File size={14} />, category: 'File', action: () => {} },
    { id: 'toggle-terminal', label: 'Toggle Terminal', description: 'Show or hide integrated terminal', icon: <Terminal size={14} />, category: 'View', action: () => useAppStore.getState().setActivePanel('terminal') },
    { id: 'toggle-ai-chat', label: 'Toggle AI Chat', description: 'Open AI assistant panel', icon: <Sparkles size={14} />, category: 'View', action: () => useAppStore.getState().toggleAIChat() },
    { id: 'toggle-settings', label: 'Open Settings', description: 'Configure Nova IDE', icon: <Settings size={14} />, category: 'Preferences', action: () => useAppStore.getState().toggleSettings() },
    { id: 'toggle-extensions', label: 'Extensions', description: 'Manage extensions', icon: <Puzzle size={14} />, category: 'Preferences', action: () => useAppStore.getState().toggleExtensions() },
    { id: 'toggle-debug', label: 'Toggle Debug Panel', description: 'Show debug controls', icon: <Bug size={14} />, category: 'View', action: () => {} },
    { id: 'git-commit', label: 'Git: Commit', description: 'Commit staged changes', icon: <GitBranch size={14} />, category: 'Git', action: () => {} },
    { id: 'git-push', label: 'Git: Push', description: 'Push commits to remote', icon: <GitBranch size={14} />, category: 'Git', action: () => {} },
    { id: 'git-pull', label: 'Git: Pull', description: 'Pull from remote', icon: <GitBranch size={14} />, category: 'Git', action: () => {} },
  ];

  const filteredCommands = commands.filter(
    (c) => c.label.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AnimatePresence>
      {showCommandPalette && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm"
          onClick={toggleCommandPalette}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15 }}
            className="w-[600px] glass-panel overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-glass-border">
              <Command size={16} className="text-primary" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent outline-none text-sm text-gray-200 placeholder:text-gray-600"
              />
              <span className="text-[10px] text-gray-600 bg-surface-300/50 px-1.5 py-0.5 rounded">ESC</span>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredCommands.map((cmd, i) => (
                <button
                  key={cmd.id}
                  className={`flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors ${
                    i === selectedIndex ? 'bg-primary/20 text-primary' : 'text-gray-300 hover:bg-glass-hover'
                  }`}
                  onClick={() => { cmd.action(); toggleCommandPalette(); }}
                  onMouseEnter={() => setSelectedIndex(i)}
                >
                  <span className="text-gray-500">{cmd.icon}</span>
                  <div className="flex-1 text-left">
                    <span>{cmd.label}</span>
                    <span className="ml-2 text-xs text-gray-600">{cmd.description}</span>
                  </div>
                  <span className="text-[10px] text-gray-600">{cmd.category}</span>
                </button>
              ))}
              {filteredCommands.length === 0 && (
                <div className="px-3 py-8 text-center text-sm text-gray-600">No commands found</div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
