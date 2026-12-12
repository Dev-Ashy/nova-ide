import React from 'react';
import { GitBranch, Circle, Wifi, WifiOff, Cpu } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';
import { useEditorStore } from '@editor/store/editorStore';
import { useGitStore } from '@git/store/gitStore';
import { useAIChatStore } from '@ai/store/aiChatStore';

export function StatusBar() {
  const { workspace, toggleAIChat, toggleCommandPalette } = useAppStore();
  const { activeFile } = useEditorStore();
  const { currentBranch } = useGitStore();
  const { activeProvider } = useAIChatStore();

  return (
    <div className="flex items-center justify-between h-6 px-3 bg-[var(--titlebar-bg)] border-t border-[var(--border-primary)] text-[11px] text-gray-500">
      <div className="flex items-center gap-3">
        {currentBranch && (
          <button className="flex items-center gap-1 hover:text-gray-300 transition-colors">
            <GitBranch size={12} />
            {currentBranch}
          </button>
        )}
        {activeFile && (
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-accent-green" />
            {activeFile.language}
          </span>
        )}
        {activeFile && (
          <span>
            Ln {activeFile.cursorPosition?.line || 1}, Col {activeFile.cursorPosition?.column || 1}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {workspace && (
          <span className="text-gray-600">{workspace.name}</span>
        )}
        <button onClick={toggleCommandPalette} className="hover:text-gray-300 transition-colors">
          <Cpu size={12} />
        </button>
        <button onClick={toggleAIChat} className="flex items-center gap-1 hover:text-gray-300 transition-colors">
          {activeProvider ? <Wifi size={12} className="text-accent-green" /> : <WifiOff size={12} className="text-accent-red" />}
          {activeProvider || 'No AI'}
        </button>
      </div>
    </div>
  );
}
