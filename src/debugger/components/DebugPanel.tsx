import React, { useState } from 'react';
import {
  Play, Stop, Pause, SkipForward, SkipBack, ArrowUp, ArrowDown,
  Crosshair, Variable, List, Watch, Terminal as TerminalIcon, Plus, X,
} from 'lucide-react';
import { useDebugStore } from '../store/debugStore';

export function DebugPanel() {
  const {
    isRunning, isPaused, variables, callStack, watchExpressions, output,
    startDebugging, stopDebugging, pauseDebugging, continueDebugging,
    stepOver, stepInto, stepOut, addWatch, removeWatch, clearOutput,
  } = useDebugStore();

  const [newWatch, setNewWatch] = useState('');
  const [activeTab, setActiveTab] = useState<'variables' | 'watch' | 'callstack' | 'output'>('variables');

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)]">
      <div className="flex items-center justify-between px-3 py-1 border-b border-[var(--border-primary)]">
        <div className="flex items-center gap-1">
          <button onClick={() => startDebugging()} className="icon-button text-accent-green hover:bg-accent-green/10" title="Start Debugging" disabled={isRunning}>
            <Play size={14} />
          </button>
          <button onClick={pauseDebugging} className="icon-button" title="Pause" disabled={!isRunning || isPaused}>
            <Pause size={14} />
          </button>
          <button onClick={stopDebugging} className="icon-button text-accent-red hover:bg-accent-red/10" title="Stop" disabled={!isRunning}>
            <Stop size={14} />
          </button>
          <div className="w-px h-4 bg-border-primary mx-1" />
          <button onClick={stepOver} className="icon-button" title="Step Over" disabled={!isPaused}>
            <SkipForward size={14} />
          </button>
          <button onClick={stepInto} className="icon-button" title="Step Into" disabled={!isPaused}>
            <ArrowDown size={14} />
          </button>
          <button onClick={stepOut} className="icon-button" title="Step Out" disabled={!isPaused}>
            <ArrowUp size={14} />
          </button>
          <button onClick={continueDebugging} className="icon-button" title="Continue" disabled={!isPaused}>
            <Play size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-0 px-2 border-b border-[var(--border-primary)]">
        {(['variables', 'watch', 'callstack', 'output'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-2 py-1 text-[10px] font-medium capitalize border-b-2 transition-colors ${
              activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === 'variables' && (
          <div className="space-y-1">
            {variables.length === 0 ? (
              <p className="text-xs text-gray-600 text-center py-4">No variables (not in debug mode)</p>
            ) : (
              variables.map((v, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-mono">
                  <Variable size={10} className="text-accent-cyan" />
                  <span className="text-gray-400">{Object.keys(v)[0]}</span>
                  <span className="text-gray-600">=</span>
                  <span className="text-accent-orange">{JSON.stringify(Object.values(v)[0])}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'watch' && (
          <div>
            <div className="flex items-center gap-1 mb-2">
              <input
                type="text"
                value={newWatch}
                onChange={(e) => setNewWatch(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && newWatch) { addWatch(newWatch); setNewWatch(''); } }}
                placeholder="Add expression..."
                className="glass-input flex-1 text-[10px] py-1"
              />
              <button onClick={() => { if (newWatch) { addWatch(newWatch); setNewWatch(''); } }} className="icon-button">
                <Plus size={12} />
              </button>
            </div>
            {watchExpressions.map((w, i) => (
              <div key={i} className="flex items-center justify-between px-2 py-1 text-xs font-mono hover:bg-glass-hover rounded">
                <span className="text-gray-400">{w.expression}</span>
                <div className="flex items-center gap-2">
                  <span className="text-accent-green">{w.value ?? '<pending>'}</span>
                  <button onClick={() => removeWatch(w.expression)} className="text-gray-600 hover:text-gray-300">
                    <X size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'callstack' && (
          <div className="space-y-1">
            {callStack.length === 0 ? (
              <p className="text-xs text-gray-600 text-center py-4">No call stack</p>
            ) : (
              callStack.map((frame, i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1 text-xs font-mono hover:bg-glass-hover rounded">
                  <span className="text-gray-500">{frame.name}</span>
                  <span className="text-gray-600">at</span>
                  <span className="text-accent-cyan">{frame.file}</span>
                  <span className="text-gray-600">:</span>
                  <span className="text-accent-orange">{frame.line}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'output' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-gray-500">Debug Console</span>
              <button onClick={clearOutput} className="icon-button" title="Clear">
                <X size={12} />
              </button>
            </div>
            <div className="font-mono text-xs space-y-0.5">
              {output.map((line, i) => (
                <div key={i} className="text-gray-400">{line}</div>
              ))}
              {output.length === 0 && <div className="text-gray-600">Output will appear here</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
