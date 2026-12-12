import React from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Sidebar } from './Sidebar';
import { EditorArea } from '@editor/components/EditorArea';
import { TerminalPanel } from '@terminal/components/TerminalPanel';
import { DebugPanel } from '@debugger/components/DebugPanel';
import { AIChatPanel } from '@ai/components/AIChatPanel';
import { OutputPanel } from '@ui/components/OutputPanel';
import { useAppStore } from '@app/store/appStore';

export function WorkspaceLayout() {
  const { activePanel, showAIChat } = useAppStore();
  const showBottomPanel = activePanel === 'terminal' || activePanel === 'debug' || activePanel === 'output';

  return (
    <div className="flex h-full bg-[var(--bg-primary)]">
      <Sidebar />
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel minSize={30} defaultSize={showAIChat ? 60 : 100}>
          <PanelGroup direction="vertical">
            <Panel minSize={20} defaultSize={showBottomPanel ? 70 : 100}>
              <EditorArea />
            </Panel>
            {showBottomPanel && (
              <>
                <PanelResizeHandle className="h-1 bg-[var(--border-secondary)] hover:bg-primary/50 transition-colors cursor-row-resize" />
                <Panel minSize={10} defaultSize={30} maxSize={50}>
                  {activePanel === 'terminal' && <TerminalPanel />}
                  {activePanel === 'debug' && <DebugPanel />}
                  {activePanel === 'output' && <OutputPanel />}
                </Panel>
              </>
            )}
          </PanelGroup>
        </Panel>
        {showAIChat && (
          <>
            <PanelResizeHandle className="w-1 bg-[var(--border-secondary)] hover:bg-primary/50 transition-colors cursor-col-resize" />
            <Panel minSize={20} defaultSize={40} maxSize={50}>
              <AIChatPanel />
            </Panel>
          </>
        )}
      </PanelGroup>
    </div>
  );
}
