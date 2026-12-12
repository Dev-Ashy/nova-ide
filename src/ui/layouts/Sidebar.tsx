import React from 'react';
import { useAppStore } from '@app/store/appStore';
import { FileExplorer } from '@ui/components/FileExplorer';
import { SearchPanel } from '@ui/components/SearchPanel';
import { GitPanel } from '@git/components/GitPanel';

export function Sidebar() {
  const { activeSidebar } = useAppStore();

  return (
    <div className="w-60 bg-[var(--sidebar-bg)] border-r border-[var(--border-primary)] flex flex-col">
      <div className="panel-header">
        <span>
          {activeSidebar === 'explorer' && 'Explorer'}
          {activeSidebar === 'search' && 'Search'}
          {activeSidebar === 'git' && 'Source Control'}
          {activeSidebar === 'extensions' && 'Extensions'}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {activeSidebar === 'explorer' && <FileExplorer />}
        {activeSidebar === 'search' && <SearchPanel />}
        {activeSidebar === 'git' && <GitPanel />}
      </div>
    </div>
  );
}
