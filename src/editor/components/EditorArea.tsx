import React, { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Circle } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { MonacoEditor } from './MonacoEditor';

export function EditorArea() {
  const { tabs, activeFile, activeFilePath, closeFile, setActiveFile } = useEditorStore();

  return (
    <div className="flex flex-col h-full bg-[var(--editor-bg)]">
      {tabs.length > 0 && (
        <div className="flex items-center bg-[var(--bg-secondary)] border-b border-[var(--border-primary)] overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              data-active={tab.filePath === activeFilePath}
              className="editor-tab group flex-shrink-0 max-w-[200px]"
              onClick={() => setActiveFile(tab.filePath)}
            >
              {tab.isDirty && <Circle size={10} className="text-gray-400 fill-gray-400" />}
              <span className="truncate text-xs">{tab.fileName}</span>
              <button
                onClick={(e) => { e.stopPropagation(); closeFile(tab.filePath); }}
                className="ml-1 p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-glass-hover transition-all"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 relative">
        {activeFile ? (
          <MonacoEditor key={activeFile.filePath} tab={activeFile} />
        ) : (
          <div className="flex items-center justify-center h-full text-sm text-gray-600">
            <div className="text-center">
              <p className="text-lg mb-2">No file open</p>
              <p className="text-xs">Select a file from the explorer or use Ctrl+P</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
