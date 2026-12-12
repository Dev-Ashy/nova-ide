import React, { useState, useCallback } from 'react';
import { Search, X, File, ChevronRight, CaseSensitive, WholeWord, Regex } from 'lucide-react';
import { motion } from 'framer-motion';

export function SearchPanel() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ file: string; line: number; content: string; match: string }[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    const api = (window as any).electronAPI;
    const { workspace } = await import('@app/store/appStore').then((m) => m.useAppStore.getState());
    if (workspace?.path && api?.file?.getWorkspaceFiles) {
      const files = await api.file.getWorkspaceFiles(workspace.path);
      const searchResults: typeof results = [];
      for (const filePath of files.slice(0, 100)) {
        try {
          const content = await api.file.readFile(filePath);
          const lines = content.split('\n');
          lines.forEach((line: string, i: number) => {
            const idx = line.toLowerCase().indexOf(query.toLowerCase());
            if (idx >= 0) {
              const start = Math.max(0, idx - 30);
              const end = Math.min(line.length, idx + query.length + 30);
              searchResults.push({
                file: filePath,
                line: i + 1,
                content: line.substring(start, end),
                match: line.substring(idx, idx + query.length),
              });
            }
          });
        } catch {}
      }
      setResults(searchResults.slice(0, 200));
    }
    setSearching(false);
  }, [query]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-2">
        <div className="flex items-center gap-2 glass-input px-2 py-1">
          <Search size={14} className="text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search files..."
            className="flex-1 bg-transparent outline-none text-xs text-gray-200"
          />
          {query && <X size={14} className="text-gray-500 cursor-pointer hover:text-gray-300" onClick={() => setResults([])} />}
        </div>
        <div className="flex items-center gap-1 mt-2">
          {[
            { icon: <CaseSensitive size={12} />, tooltip: 'Match Case' },
            { icon: <WholeWord size={12} />, tooltip: 'Whole Word' },
            { icon: <Regex size={12} />, tooltip: 'Use Regex' },
          ].map((btn, i) => (
            <button key={i} className="p-1 rounded hover:bg-glass-hover text-gray-500 hover:text-gray-300 transition-colors" title={btn.tooltip}>
              {btn.icon}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {results.map((r, i) => (
          <button key={i} className="sidebar-item flex-col items-start gap-0 py-1">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <File size={10} />
              <span className="truncate">{r.file.split('\\').pop()}</span>
              <span>:</span>
              <span>{r.line}</span>
            </div>
            <div className="text-xs text-gray-400 truncate w-full text-left pl-4 font-mono">
              {r.content.split(r.match).map((part: string, j: number) => (
                <span key={j}>
                  {part}
                  {j < r.content.split(r.match).length - 1 && <span className="text-accent-orange bg-accent-orange/10 rounded px-0.5">{r.match}</span>}
                </span>
              ))}
            </div>
          </button>
        ))}
        {!searching && query && results.length === 0 && (
          <div className="px-4 py-8 text-center text-xs text-gray-600">No results found</div>
        )}
      </div>
    </div>
  );
}
