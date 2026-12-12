import React, { useCallback, useRef } from 'react';
import Editor, { OnMount, BeforeMount, OnChange } from '@monaco-editor/react';
import { useEditorStore } from '../store/editorStore';
import { useSettingsStore } from '@settings/store/settingsStore';
import { useThemeStore } from '@ui/themes/store/themeStore';
import type { EditorTab } from '@shared/types';

interface Props {
  tab: EditorTab;
}

export function MonacoEditor({ tab }: Props) {
  const { updateContent, setCursorPosition, setScrollPosition, markSaved } = useEditorStore();
  const { fontSize, fontFamily, tabSize, wordWrap, showMinimap: settingsMinimap, showLineNumbers: settingsLineNumbers } = useSettingsStore();
  const { currentTheme } = useThemeStore();
  const editorRef = useRef<any>(null);

  const handleBeforeMount: BeforeMount = (monaco) => {
    monaco.editor.defineTheme('nova-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c586c0' },
        { token: 'string', foreground: 'ce9178' },
        { token: 'number', foreground: 'b5cea8' },
        { token: 'type', foreground: '4ec9b0' },
        { token: 'function', foreground: 'dcdcaa' },
        { token: 'variable', foreground: '9cdcfe' },
        { token: 'constant', foreground: '4fc1ff' },
      ],
      colors: {
        'editor.background': currentTheme.colors['editor-bg'],
        'editor.foreground': currentTheme.colors['text-primary'],
        'editor.lineHighlightBackground': currentTheme.colors['editor-line'],
        'editor.selectionBackground': currentTheme.colors['editor-selection'],
        'editorCursor.foreground': currentTheme.colors['editor-cursor'],
        'editorLineNumber.foreground': currentTheme.colors['text-muted'],
        'editorLineNumber.activeForeground': currentTheme.colors['text-secondary'],
        'editor.selectionHighlightBackground': 'rgba(99,102,241,0.15)',
        'editor.wordHighlightBackground': 'rgba(99,102,241,0.1)',
        'editorBracketMatch.background': 'rgba(99,102,241,0.2)',
        'editorBracketMatch.border': 'rgba(99,102,241,0.5)',
        'editorGutter.background': currentTheme.colors['editor-bg'],
        'editorWidget.background': currentTheme.colors['bg-secondary'],
        'editorWidget.border': currentTheme.colors['border-primary'],
        'scrollbarSlider.background': 'rgba(255,255,255,0.1)',
        'scrollbarSlider.hoverBackground': 'rgba(255,255,255,0.15)',
        'scrollbarSlider.activeBackground': 'rgba(255,255,255,0.2)',
        'minimap.background': currentTheme.colors['editor-bg'],
      },
    });
  };

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    editor.focus();

    editor.onDidChangeCursorPosition((e) => {
      setCursorPosition(tab.filePath, e.position.lineNumber, e.position.column);
    });

    editor.onDidScrollChange((e) => {
      setScrollPosition(tab.filePath, e.scrollTop, e.scrollLeft);
    });

    editor.addAction({
      id: 'save-file',
      label: 'Save File',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
      run: async () => {
        const api = (window as any).electronAPI;
        if (api?.file?.writeFile) {
          try {
            await api.file.writeFile(tab.filePath, editor.getValue());
            markSaved(tab.filePath);
          } catch (err) {
            console.error('Failed to save file:', err);
          }
        }
      },
    });

    editor.addAction({
      id: 'find-in-files',
      label: 'Find in Files',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyF],
      run: () => {},
    });
  };

  const handleChange: OnChange = (value) => {
    if (value !== undefined) {
      updateContent(tab.filePath, value);
    }
  };

  return (
    <Editor
      key={tab.filePath}
      defaultLanguage={tab.language}
      defaultValue={tab.content}
      theme="nova-dark"
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      onChange={handleChange}
      options={{
        fontSize: fontSize,
        fontFamily: fontFamily,
        tabSize: tabSize,
        wordWrap: wordWrap ? 'on' : 'off',
        minimap: { enabled: settingsMinimap },
        lineNumbers: settingsLineNumbers ? 'on' : 'off',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        padding: { top: 8 },
        bracketPairColorization: { enabled: true },
        matchBrackets: 'always',
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        formatOnPaste: true,
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        folding: true,
        foldingHighlight: true,
        renderWhitespace: 'selection',
        renderLineHighlight: 'all',
        selectionHighlight: true,
        occurrencesHighlight: 'singleFile',
        codeLens: true,
        colorDecorators: true,
        links: true,
        multiCursorModifier: 'alt',
        dragAndDrop: true,
      }}
    />
  );
}
