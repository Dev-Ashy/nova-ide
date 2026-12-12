import * as path from 'path';
import * as fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'nova-data');

interface Store {
  [table: string]: any[];
}

function getStore(): Store {
  const filePath = path.join(DB_PATH, 'nova-store.json');
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
  } catch {}
  return {};
}

function saveStore(store: Store): void {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
  }
  fs.writeFileSync(path.join(DB_PATH, 'nova-store.json'), JSON.stringify(store, null, 2), 'utf-8');
}

export function initDatabase(): void {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
  }
  const store = getStore();
  if (!store.workspaces) store.workspaces = [];
  if (!store.files) store.files = [];
  if (!store.tabs) store.tabs = [];
  if (!store.terminals) store.terminals = [];
  if (!store.ai_providers) store.ai_providers = [];
  if (!store.ai_conversations) store.ai_conversations = [];
  if (!store.ai_messages) store.ai_messages = [];
  if (!store.extensions) store.extensions = [];
  if (!store.debug_configs) store.debug_configs = [];
  if (!store.breakpoints) store.breakpoints = [];
  if (!store.keybindings) store.keybindings = [];
  if (!store.snippets) store.snippets = [];
  if (!store.themes) store.themes = [];
  if (!store.search_history) store.search_history = [];
  if (!store.settings) store.settings = [];
  saveStore(store);
}

export function getTable(tableName: string): any[] {
  const store = getStore();
  return store[tableName] || [];
}

export function insertRecord(tableName: string, record: any): void {
  const store = getStore();
  if (!store[tableName]) store[tableName] = [];
  store[tableName].push({ ...record, id: record.id || `${Date.now()}-${Math.random().toString(36).slice(2)}` });
  saveStore(store);
}

export function updateRecord(tableName: string, id: string, updates: Record<string, any>): void {
  const store = getStore();
  const records = store[tableName];
  if (records) {
    const idx = records.findIndex((r: any) => r.id === id);
    if (idx >= 0) {
      records[idx] = { ...records[idx], ...updates };
      saveStore(store);
    }
  }
}

export function deleteRecord(tableName: string, id: string): void {
  const store = getStore();
  if (store[tableName]) {
    store[tableName] = store[tableName].filter((r: any) => r.id !== id);
    saveStore(store);
  }
}

export function queryTable(tableName: string, filter?: (record: any) => boolean): any[] {
  const records = getTable(tableName);
  return filter ? records.filter(filter) : records;
}
