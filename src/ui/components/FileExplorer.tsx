import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, Plus, RefreshCw, MoreHorizontal, FileCode, FileJson, FileImage, FileText } from 'lucide-react';
import { useEditorStore } from '@editor/store/editorStore';
import { motion, AnimatePresence } from 'framer-motion';

interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
  expanded?: boolean;
  depth: number;
}

export function FileExplorer() {
  const [rootNodes, setRootNodes] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; node: FileNode } | null>(null);
  const { openFile, activeFilePath } = useEditorStore();

  const loadDirectory = useCallback(async (dirPath: string, depth = 0): Promise<FileNode[]> => {
    const api = (window as any).electronAPI;
    if (!api?.file?.readDirectory) return [];
    try {
      const entries = await api.file.readDirectory(dirPath);
      const nodes: FileNode[] = [];
      for (const entry of entries) {
        if (entry.name.startsWith('.') && entry.name !== '.env') continue;
        const node: FileNode = {
          name: entry.name,
          path: entry.path,
          isDirectory: entry.isDirectory,
          depth,
        };
        if (entry.isDirectory) {
          node.children = [];
          node.expanded = false;
        }
        nodes.push(node);
      }
      nodes.sort((a, b) => {
        if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
      return nodes;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const api = (window as any).electronAPI;
      const { workspace } = await import('@app/store/appStore').then((m) => m.useAppStore.getState());
      if (workspace?.path && api?.file?.readDirectory) {
        const nodes = await loadDirectory(workspace.path);
        setRootNodes(nodes);
      }
      setLoading(false);
    };
    init();
  }, [loadDirectory]);

  const toggleExpand = async (node: FileNode) => {
    if (!node.isDirectory) {
      openFile(node.path);
      return;
    }
    node.expanded = !node.expanded;
    if (node.expanded && node.children?.length === 0) {
      node.children = await loadDirectory(node.path);
    }
    setRootNodes([...rootNodes]);
  };

  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'ts':
      case 'tsx':
      case 'js':
      case 'jsx':
        return <FileCode size={14} className="text-accent-cyan" />;
      case 'json':
        return <FileJson size={14} className="text-accent-orange" />;
      case 'png':
      case 'jpg':
      case 'svg':
        return <FileImage size={14} className="text-accent-pink" />;
      case 'md':
        return <FileText size={14} className="text-gray-400" />;
      default:
        return <File size={14} className="text-gray-500" />;
    }
  };

  const renderNode = (node: FileNode) => (
    <div key={node.path}>
      <div
        className={`sidebar-item group ${activeFilePath === node.path ? 'bg-primary/10 text-primary' : ''}`}
        style={{ paddingLeft: `${12 + node.depth * 16}px` }}
        onClick={() => toggleExpand(node)}
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY, node });
        }}
      >
        {node.isDirectory ? (
          node.expanded ? <ChevronDown size={12} className="text-gray-500" /> : <ChevronRight size={12} className="text-gray-500" />
        ) : (
          <span className="w-3" />
        )}
        <span className="flex-shrink-0">
          {node.isDirectory ? (
            node.expanded ? <FolderOpen size={14} className="text-accent-cyan" /> : <Folder size={14} className="text-accent-cyan" />
          ) : (
            getFileIcon(node.name)
          )}
        </span>
        <span className="truncate text-xs">{node.name}</span>
      </div>
      <AnimatePresence>
        {node.isDirectory && node.expanded && node.children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {node.children.map(renderNode)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="loading-dot w-2 h-2 bg-primary rounded-full mx-1" />
        <div className="loading-dot w-2 h-2 bg-primary rounded-full mx-1" />
        <div className="loading-dot w-2 h-2 bg-primary rounded-full mx-1" />
      </div>
    );
  }

  return (
    <div className="select-none" onContextMenu={() => setContextMenu(null)}>
      {rootNodes.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-gray-600">
          <Folder size={32} className="mx-auto mb-2 text-gray-700" />
          <p>No files open</p>
          <p className="text-xs mt-1">Open a folder to get started</p>
        </div>
      ) : (
        rootNodes.map(renderNode)
      )}
      {contextMenu && (
        <div
          className="fixed z-50 glass-panel py-1 min-w-[160px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          {['New File', 'New Folder', 'Rename', 'Delete', 'Copy Path'].map((item) => (
            <button key={item} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-primary/20 transition-colors">{item}</button>
          ))}
        </div>
      )}
    </div>
  );
}
