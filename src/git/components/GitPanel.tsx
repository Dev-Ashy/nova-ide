import React, { useState, useEffect } from 'react';
import { GitBranch, Plus, RefreshCw, Check, X, File, FilePlus, FileMinus, FileEdit, ArrowUpCircle, GitCommit } from 'lucide-react';

export function GitPanel() {
  const [commitMessage, setCommitMessage] = useState('');
  const [changes, setChanges] = useState<any[]>([]);
  const [branch, setBranch] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setLoading(true);
    const api = (window as any).electronAPI;
    const { workspace } = await import('@app/store/appStore').then((m) => m.useAppStore.getState());
    if (workspace?.path && api?.git) {
      try {
        const raw = await api.git.status(workspace.path);
        const branchRaw = await api.git.branch(workspace.path);
        const currentBranch = (branchRaw || '').split('\n').find((b: string) => b.startsWith('*'))?.slice(2) || null;
        setBranch(currentBranch);

        const parsed = (raw || '').split('\n').filter((l: string) => l.trim()).map((l: string) => ({
          path: l.slice(3).trim(),
          code: l.slice(0, 2),
          staged: l[1] !== ' ',
        }));
        setChanges(parsed);
      } catch {}
    }
    setLoading(false);
  };

  const handleCommit = async () => {
    if (!commitMessage.trim()) return;
    const api = (window as any).electronAPI;
    const { workspace } = await import('@app/store/appStore').then((m) => m.useAppStore.getState());
    if (workspace?.path && api?.git) {
      await api.git.add(workspace.path, ['.']);
      await api.git.commit(workspace.path, commitMessage);
      setCommitMessage('');
      await loadStatus();
    }
  };

  const getIcon = (code: string) => {
    switch (code.trim()) {
      case 'M': return <FileEdit size={14} className="text-accent-orange" />;
      case 'A': return <FilePlus size={14} className="text-accent-green" />;
      case 'D': return <FileMinus size={14} className="text-accent-red" />;
      case '?': return <FilePlus size={14} className="text-gray-500" />;
      default: return <File size={14} className="text-gray-500" />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-primary)]">
        <div className="flex items-center gap-2">
          <GitBranch size={14} className="text-primary" />
          <span className="text-xs font-medium text-gray-300">{branch || 'No repo'}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={loadStatus} className="icon-button" title="Refresh">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {changes.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-gray-600">
            <GitBranch size={24} className="mx-auto mb-2 text-gray-700" />
            <p>No changes</p>
          </div>
        ) : (
          <div>
            <div className="px-3 py-1.5 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Changes ({changes.length})
            </div>
            {changes.map((change, i) => (
              <div key={i} className="sidebar-item gap-2">
                {getIcon(change.code)}
                <span className="truncate text-xs">{change.path}</span>
                {change.staged && <span className="badge-success text-[8px]">staged</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-[var(--border-primary)]">
        <div className="flex gap-2">
          <input
            type="text"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCommit()}
            placeholder="Commit message..."
            className="glass-input flex-1 text-xs"
          />
          <button
            onClick={handleCommit}
            disabled={!commitMessage.trim()}
            className="glass-button-primary flex items-center gap-1 text-xs"
          >
            <GitCommit size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
