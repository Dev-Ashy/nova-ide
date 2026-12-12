import React, { useEffect, useRef, useCallback } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebglAddon } from '@xterm/addon-webgl';
import { SearchAddon } from '@xterm/addon-search';

import '@xterm/xterm/css/xterm.css';

interface Props {
  sessionId: string;
}

export function XTerm({ sessionId }: Props) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const { sessions, defaultTheme } = useTerminalStore();
  const { currentTheme } = useThemeStore();

  useEffect(() => {
    if (!terminalRef.current) return;

    const session = sessions.find((s) => s.id === sessionId);
    const theme = session?.theme || defaultTheme;

    const term = new Terminal({
      fontSize: 13,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      cursorBlink: true,
      cursorStyle: 'bar',
      cursorWidth: 2,
      allowTransparency: true,
      theme: {
        background: 'transparent',
        foreground: theme.foreground,
        cursor: theme.cursor,
        cursorAccent: theme.cursorAccent,
        selectionBackground: theme.selectionBackground,
        black: theme.black,
        red: theme.red,
        green: theme.green,
        yellow: theme.yellow,
        blue: theme.blue,
        magenta: theme.magenta,
        cyan: theme.cyan,
        white: theme.white,
        brightBlack: theme.brightBlack,
        brightRed: theme.brightRed,
        brightGreen: theme.brightGreen,
        brightYellow: theme.brightYellow,
        brightBlue: theme.brightBlue,
        brightMagenta: theme.brightMagenta,
        brightCyan: theme.brightCyan,
        brightWhite: theme.brightWhite,
      },
      allowProposedApi: true,
      smoothScrollDuration: 150,
      minimumContrastRatio: 4.5,
      fontSize: 13,
      letterSpacing: 0.5,
      lineHeight: 1.3,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    fitAddonRef.current = fitAddon;

    const searchAddon = new SearchAddon();
    term.loadAddon(searchAddon);

    try {
      const webglAddon = new WebglAddon();
      term.loadAddon(webglAddon);
    } catch {
      // WebGL not available, fallback to canvas
    }

    term.open(terminalRef.current);

    try {
      fitAddon.fit();
    } catch {}

    term.onData((data) => {
      const api = (window as any).electronAPI;
      if (api?.terminal?.write) {
        api.terminal.write(sessionId, data);
      }
    });

    const resizeObserver = new ResizeObserver(() => {
      try { fitAddon.fit(); } catch {}
    });
    resizeObserver.observe(terminalRef.current);

    const api = (window as any).electronAPI;
    if (api?.terminal?.create) {
      api.terminal.create(sessionId);
    }

    if (api?.terminal?.onData) {
      api.terminal.onData((id: string, data: string) => {
        if (id === sessionId) {
          term.write(data);
        }
      });
    }

    if (api?.terminal?.onExit) {
      api.terminal.onExit((id: string, code: number) => {
        if (id === sessionId) {
          term.write(`\r\n\x1b[31mProcess exited with code ${code}\x1b[0m\r\n`);
        }
      });
    }

    xtermRef.current = term;

    return () => {
      resizeObserver.disconnect();
      term.dispose();
      if (api?.terminal?.kill) {
        api.terminal.kill(sessionId);
      }
    };
  }, [sessionId]);

  return (
    <div
      ref={terminalRef}
      className="w-full h-full"
      style={{
        background: 'transparent',
        backdropFilter: currentTheme.colors['editor-bg'] === '#0a0a0f' ? 'blur(2px)' : 'none',
      }}
    />
  );
}
