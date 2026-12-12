export interface FileInfo {
  name: string;
  path: string;
  isDirectory: boolean;
  isFile: boolean;
  isSymlink: boolean;
  extension?: string;
  size?: number;
  created?: string;
  modified?: string;
}

export interface EditorTab {
  id: string;
  filePath: string;
  fileName: string;
  language: string;
  content: string;
  savedContent: string;
  isDirty: boolean;
  cursorPosition: { line: number; column: number };
  scrollPosition: { top: number; left: number };
  pinned: boolean;
  lastActive: number;
}

export interface TerminalSession {
  id: string;
  name: string;
  shell: string;
  cwd: string;
  theme?: TerminalTheme;
}

export interface TerminalTheme {
  background: string;
  foreground: string;
  cursor: string;
  cursorAccent: string;
  selectionBackground: string;
  black: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
  brightBlack: string;
  brightRed: string;
  brightGreen: string;
  brightYellow: string;
  brightBlue: string;
  brightMagenta: string;
  brightCyan: string;
  brightWhite: string;
}

export interface AIProviderConfig {
  id: string;
  name: string;
  provider: 'openrouter' | 'openai' | 'anthropic' | 'deepseek' | 'gemini' | 'groq' | 'ollama' | 'lmstudio' | 'custom';
  apiKey?: string;
  baseUrl?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
  isDefault: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  contextLength: number;
  pricing: { prompt: number; completion: number };
  isFree: boolean;
  capabilities: string[];
}

export interface Conversation {
  id: string;
  title: string;
  providerId: string;
  model: string;
  messages: Message[];
  tokensUsed: number;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  tokens?: number;
  metadata?: Record<string, any>;
}

export interface Extension {
  id: string;
  name: string;
  version: string;
  publisher: string;
  description: string;
  icon?: string;
  categories: string[];
  contributes: ExtensionContribution[];
  isEnabled: boolean;
  isBuiltin: boolean;
  path?: string;
}

export interface ExtensionContribution {
  type: 'theme' | 'language' | 'command' | 'keybinding' | 'snippet' | 'menus' | 'views';
  data: any;
}

export interface DebugConfig {
  id: string;
  name: string;
  type: 'node' | 'python' | 'cpp' | 'custom';
  request: 'launch' | 'attach';
  program?: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string>;
  config?: Record<string, any>;
}

export interface Breakpoint {
  id: string;
  filePath: string;
  line: number;
  condition?: string;
  enabled: boolean;
  hitCount: number;
}

export interface Settings {
  theme: string;
  fontSize: number;
  fontFamily: string;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: boolean;
  autoSave: boolean;
  autoSaveDelay: number;
  terminalFontSize: number;
  terminalFontFamily: string;
  terminalTransparency: number;
  terminalBlur: boolean;
  aiTemperature: number;
  aiMaxTokens: number;
  aiDefaultModel: string;
  aiAutoDetectFree: boolean;
  aiFallbackModels: string[];
  keybindings: Record<string, string>;
  extensions: Record<string, boolean>;
  workspaceSettings: Record<string, any>;
}

export interface Theme {
  id: string;
  name: string;
  type: 'dark' | 'light';
  colors: Record<string, string>;
  tokenColors: TokenColor[];
  isBuiltin: boolean;
  isActive: boolean;
}

export interface TokenColor {
  scope: string | string[];
  settings: {
    foreground?: string;
    background?: string;
    fontStyle?: string;
  };
}

export interface GitStatus {
  branch: string;
  changes: GitChange[];
  ahead: number;
  behind: number;
}

export interface GitChange {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'renamed' | 'untracked';
  staged: boolean;
}

export interface GitCommit {
  hash: string;
  author: string;
  date: string;
  message: string;
}
