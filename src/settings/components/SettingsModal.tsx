import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Monitor, Palette, Terminal, Cpu, Keyboard, Puzzle, FileCode, Database, Cloud } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';
import { useSettingsStore } from '../store/settingsStore';
import { useThemeStore } from '@ui/themes/store/themeStore';

const sections = [
  { id: 'general', label: 'General', icon: <Monitor size={14} /> },
  { id: 'editor', label: 'Editor', icon: <FileCode size={14} /> },
  { id: 'theme', label: 'Theme & Appearance', icon: <Palette size={14} /> },
  { id: 'terminal', label: 'Terminal', icon: <Terminal size={14} /> },
  { id: 'ai', label: 'AI Providers', icon: <Cpu size={14} /> },
  { id: 'keybindings', label: 'Keybindings', icon: <Keyboard size={14} /> },
  { id: 'extensions', label: 'Extensions', icon: <Puzzle size={14} /> },
];

export function SettingsModal() {
  const { showSettings, toggleSettings } = useAppStore();
  const { settings, updateSettings } = useSettingsStore();
  const { themes, setTheme, currentTheme } = useThemeStore();
  const [activeSection, setActiveSection] = useState('general');

  if (!showSettings) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        onClick={toggleSettings}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-[800px] h-[600px] glass-panel flex overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-48 border-r border-glass-border p-3">
            <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <Cpu size={14} /> Settings
            </div>
            <div className="space-y-1">
              {sections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex items-center gap-2 w-full px-3 py-1.5 text-xs rounded-md transition-colors ${
                    activeSection === sec.id ? 'bg-primary/20 text-primary' : 'text-gray-400 hover:text-gray-200 hover:bg-glass-hover'
                  }`}
                >
                  {sec.icon}
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-glass-border">
              <h2 className="text-sm font-semibold text-gray-200">{sections.find((s) => s.id === activeSection)?.label}</h2>
              <button onClick={toggleSettings} className="icon-button">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeSection === 'general' && (
                <div className="space-y-4">
                  <SettingRow label="Auto Save" description="Automatically save files after delay">
                    <Toggle checked={settings.autoSave} onChange={(v) => updateSettings({ autoSave: v })} />
                  </SettingRow>
                  <SettingRow label="Auto Save Delay" description="Delay in ms before auto saving">
                    <input type="number" value={settings.autoSaveDelay} onChange={(e) => updateSettings({ autoSaveDelay: parseInt(e.target.value) || 1000 })} className="glass-input w-24 text-xs" />
                  </SettingRow>
                </div>
              )}

              {activeSection === 'editor' && (
                <div className="space-y-4">
                  <SettingRow label="Font Size" description="Editor font size in pixels">
                    <input type="number" value={settings.fontSize} onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value) || 14 })} className="glass-input w-20 text-xs" />
                  </SettingRow>
                  <SettingRow label="Font Family" description="Editor font family">
                    <input type="text" value={settings.fontFamily} onChange={(e) => updateSettings({ fontFamily: e.target.value })} className="glass-input flex-1 text-xs" />
                  </SettingRow>
                  <SettingRow label="Tab Size" description="Number of spaces per tab">
                    <select value={settings.tabSize} onChange={(e) => updateSettings({ tabSize: parseInt(e.target.value) })} className="glass-input text-xs">
                      {[2, 4, 8].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </SettingRow>
                  <SettingRow label="Word Wrap" description="Wrap lines at editor width">
                    <Toggle checked={settings.wordWrap} onChange={(v) => updateSettings({ wordWrap: v })} />
                  </SettingRow>
                  <SettingRow label="Minimap" description="Show code minimap">
                    <Toggle checked={settings.minimap} onChange={(v) => updateSettings({ minimap: v })} />
                  </SettingRow>
                  <SettingRow label="Line Numbers" description="Show line numbers in gutter">
                    <Toggle checked={settings.lineNumbers} onChange={(v) => updateSettings({ lineNumbers: v })} />
                  </SettingRow>
                </div>
              )}

              {activeSection === 'theme' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {themes.map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => setTheme(theme.id)}
                        className={`glass-card p-3 text-left hover:bg-glass-hover transition-all ${
                          currentTheme.id === theme.id ? 'ring-1 ring-primary' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-4 h-4 rounded-full border ${theme.type === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`} />
                          <span className="text-xs font-medium text-gray-200">{theme.name}</span>
                          {theme.isBuiltin && <span className="badge-info">built-in</span>}
                        </div>
                        <div className="flex gap-1">
                          {['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'].map((color, i) => (
                            <div key={i} className="w-4 h-3 rounded-sm" style={{ backgroundColor: color }} />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeSection === 'terminal' && (
                <div className="space-y-4">
                  <SettingRow label="Terminal Font Size" description="Terminal font size in pixels">
                    <input type="number" value={settings.terminalFontSize} onChange={(e) => updateSettings({ terminalFontSize: parseInt(e.target.value) || 13 })} className="glass-input w-20 text-xs" />
                  </SettingRow>
                  <SettingRow label="Terminal Font Family" description="Terminal font family">
                    <input type="text" value={settings.terminalFontFamily} onChange={(e) => updateSettings({ terminalFontFamily: e.target.value })} className="glass-input flex-1 text-xs" />
                  </SettingRow>
                  <SettingRow label="Transparency" description="Terminal background transparency">
                    <input type="range" min="0" max="0.4" step="0.05" value={settings.terminalTransparency} onChange={(e) => updateSettings({ terminalTransparency: parseFloat(e.target.value) })} className="w-32" />
                  </SettingRow>
                  <SettingRow label="Blur Effect" description="Apply backdrop blur to terminal">
                    <Toggle checked={settings.terminalBlur} onChange={(v) => updateSettings({ terminalBlur: v })} />
                  </SettingRow>
                </div>
              )}

              {activeSection === 'ai' && (
                <div className="text-sm text-gray-500">
                  AI provider configuration will be available in the AI Chat panel.
                </div>
              )}

              {activeSection === 'keybindings' && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 mb-3">Common keyboard shortcuts (custom keybinding editor coming soon)</p>
                  {[
                    ['Ctrl+S', 'Save File'],
                    ['Ctrl+Shift+P', 'Command Palette'],
                    ['Ctrl+`', 'Toggle Terminal'],
                    ['Ctrl+Shift+I', 'Toggle AI Chat'],
                    ['Ctrl+Shift+E', 'Toggle Explorer'],
                    ['F5', 'Start Debugging'],
                    ['F9', 'Toggle Breakpoint'],
                    ['F11', 'Toggle Fullscreen'],
                    ['Ctrl+P', 'Quick Open File'],
                    ['Ctrl+Shift+F', 'Search in Files'],
                  ].map(([keys, action], i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-1.5 bg-surface-300/30 rounded-md">
                      <span className="text-xs text-gray-400">{action}</span>
                      <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">{keys}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'extensions' && (
                <div className="text-sm text-gray-500">
                  Extension management is available from the Extensions panel.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function SettingRow({ label, description, children }: { label: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 bg-surface-300/20 rounded-lg">
      <div>
        <div className="text-xs font-medium text-gray-200">{label}</div>
        <div className="text-[10px] text-gray-500">{description}</div>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
        checked ? 'bg-primary' : 'bg-surface-500'
      }`}
    >
      <div
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
