import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Terminal as TerminalIcon, ChevronDown } from 'lucide-react';
import { useTerminalStore } from '../store/terminalStore';
import { XTerm } from './XTerm';

export function TerminalPanel() {
  const { sessions, activeTerminalId, createSession, killSession, setActiveTerminal } = useTerminalStore();
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (sessions.length === 0) {
      createSession();
    }
  }, []);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)]">
      <div className="flex items-center justify-between px-3 py-1 border-b border-[var(--border-primary)]">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveTerminal(s.id)}
              className={`flex items-center gap-1.5 px-2 py-0.5 text-xs rounded-t transition-colors ${
                s.id === activeTerminalId
                  ? 'bg-[var(--bg-primary)] text-gray-200 border-t border-x border-[var(--border-primary)]'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <TerminalIcon size={12} />
              {s.name}
              <X
                size={10}
                className="hover:text-gray-300 opacity-0 hover:opacity-100 transition-opacity"
                onClick={(e) => { e.stopPropagation(); killSession(s.id); }}
              />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => createSession()} className="icon-button" title="New Terminal">
            <Plus size={14} />
          </button>
          <button onClick={() => setShowMenu(!showMenu)} className="icon-button" title="More">
            <ChevronDown size={14} />
          </button>
        </div>
      </div>
      <div className="flex-1 relative">
        {sessions.map((s) => (
          <div key={s.id} className={`absolute inset-0 ${s.id === activeTerminalId ? 'z-10' : 'z-0'}`}>
            {s.id === activeTerminalId && <XTerm sessionId={s.id} />}
          </div>
        ))}
      </div>
    </div>
  );
}
