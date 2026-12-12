import React from 'react';
import { Terminal, X } from 'lucide-react';

export function OutputPanel() {
  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)]">
      <div className="panel-header">
        <span>Output</span>
        <X size={14} className="cursor-pointer" />
      </div>
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs text-gray-400">
        <p className="text-gray-600">Output panel ready</p>
      </div>
    </div>
  );
}
