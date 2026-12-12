/**
 * Nova IDE Backend Services
 *
 * Architecture Overview:
 * - Electron main process handles IPC
 * - SQLite via better-sqlite3 for local storage
 * - File system operations through sandboxed IPC
 * - Terminal processes via child_process spawn
 * - AI requests via fetch API through providers
 * - Extension loading through sandboxed eval/import
 *
 * Tauri migration path:
 * - Replace src/electron/* with src-tauri/src/*
 * - Rust backend handles: file I/O, terminal, git, settings
 * - Frontend communicates via @tauri-apps/api invoke()
 * - Keep all React/UI code identical
 */

export const BACKEND_VERSION = '1.0.0-alpha';
export const BACKEND_PLATFORM = typeof process !== 'undefined' ? process.platform : 'browser';

export interface ServiceStatus {
  database: boolean;
  fileSystem: boolean;
  terminal: boolean;
  git: boolean;
  extensions: boolean;
  aiProvider: boolean;
}

export async function checkServices(): Promise<ServiceStatus> {
  const api = (window as any).electronAPI;
  return {
    database: true,
    fileSystem: !!api?.file,
    terminal: !!api?.terminal,
    git: !!api?.git,
    extensions: !!api?.extensions,
    aiProvider: !!api?.ai,
  };
}
