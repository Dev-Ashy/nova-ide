import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { GitStatus, GitChange, GitCommit } from '@shared/types';

interface GitState {
  status: GitStatus | null;
  currentBranch: string | null;
  commits: GitCommit[];
  loading: boolean;
  error: string | null;

  fetchStatus: (repoPath: string) => Promise<void>;
  fetchCommits: (repoPath: string) => Promise<void>;
  stageFile: (repoPath: string, filePath: string) => Promise<void>;
  unstageFile: (repoPath: string, filePath: string) => Promise<void>;
  commit: (repoPath: string, message: string) => Promise<void>;
  checkoutBranch: (repoPath: string, branch: string) => Promise<void>;
}

export const useGitStore = create<GitState>()(
  immer((set) => ({
    status: null,
    currentBranch: null,
    commits: [],
    loading: false,
    error: null,

    fetchStatus: async (repoPath) => {
      set((s) => { s.loading = true; s.error = null; });
      try {
        const api = (window as any).electronAPI;
        if (api?.git) {
          const raw = await api.git.status(repoPath);
          const branch = await api.git.branch(repoPath);
          const changes: GitChange[] = (raw || '')
            .split('\n')
            .filter((l: string) => l.trim())
            .map((l: string) => ({
              path: l.slice(3).trim(),
              status: l[0] === 'M' ? 'modified' : l[0] === 'A' ? 'added' : l[0] === 'D' ? 'deleted' : l[0] === '?' ? 'untracked' : 'modified',
              staged: l[1] !== ' ',
            }));

          const currentBranch = (branch || '').split('\n').find((b: string) => b.startsWith('*'))?.slice(2) || null;

          set((s) => {
            s.status = {
              branch: currentBranch || '',
              changes,
              ahead: 0,
              behind: 0,
            };
            s.currentBranch = currentBranch;
            s.loading = false;
          });
        }
      } catch (err: any) {
        set((s) => { s.error = err.message; s.loading = false; });
      }
    },

    fetchCommits: async (repoPath) => {
      try {
        const api = (window as any).electronAPI;
        if (api?.git?.log) {
          const raw = await api.git.log(repoPath);
          const commits: GitCommit[] = (raw || '').split('\n').filter((l: string) => l.trim()).map((l: string) => {
            const [hash, author, date, ...msgParts] = l.split('|');
            return { hash, author, date, message: msgParts.join('|') };
          });
          set((s) => { s.commits = commits; });
        }
      } catch {}
    },

    stageFile: async (repoPath, filePath) => {
      const api = (window as any).electronAPI;
      if (api?.git?.add) {
        await api.git.add(repoPath, [filePath]);
        await useGitStore.getState().fetchStatus(repoPath);
      }
    },

    unstageFile: async (repoPath, filePath) => {
      const api = (window as any).electronAPI;
      if (api?.git?.checkout) {
        await api.git.checkout(repoPath, filePath);
        await useGitStore.getState().fetchStatus(repoPath);
      }
    },

    commit: async (repoPath, message) => {
      const api = (window as any).electronAPI;
      if (api?.git?.commit) {
        await api.git.commit(repoPath, message);
        await useGitStore.getState().fetchStatus(repoPath);
        await useGitStore.getState().fetchCommits(repoPath);
      }
    },

    checkoutBranch: async (repoPath, branch) => {
      const api = (window as any).electronAPI;
      if (api?.git?.checkout) {
        await api.git.checkout(repoPath, branch);
        await useGitStore.getState().fetchStatus(repoPath);
      }
    },
  }))
);
