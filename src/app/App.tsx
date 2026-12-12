import React, { useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAppStore } from './store/appStore';
import { useSettingsStore } from '@settings/store/settingsStore';
import { useThemeStore } from '@ui/themes/store/themeStore';
import { WorkspaceLayout } from '@ui/layouts/WorkspaceLayout';
import { WelcomeScreen } from '@ui/components/WelcomeScreen';
import { CommandPalette } from '@ui/components/CommandPalette';
import { AIChatPanel } from '@ai/components/AIChatPanel';
import { SettingsModal } from '@settings/components/SettingsModal';
import { ExtensionMarketplace } from '@extensions/marketplace/ExtensionMarketplace';
import { NotificationContainer } from '@ui/components/NotificationContainer';
import { TitleBar } from '@ui/components/TitleBar';
import { StatusBar } from '@ui/components/StatusBar';

export function App() {
  const { hasWorkspace, initializeApp } = useAppStore();
  const theme = useThemeStore((s) => s.currentTheme);
  const { settings } = useSettingsStore();

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    document.documentElement.className = theme?.type === 'light' ? 'light' : 'dark';
    if (theme?.colors) {
      Object.entries(theme.colors).forEach(([key, value]) => {
        document.documentElement.style.setProperty(`--${key}`, value as string);
      });
    }
  }, [theme]);

  const renderContent = () => {
    if (!hasWorkspace) {
      return <WelcomeScreen />;
    }
    return <WorkspaceLayout />;
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-surface text-gray-100 overflow-hidden select-none">
      <TitleBar />
      <div className="flex-1 overflow-hidden relative">
        {renderContent()}
        <AnimatePresence>
          <CommandPalette />
          <AIChatPanel />
          <SettingsModal />
          <ExtensionMarketplace />
        </AnimatePresence>
        <NotificationContainer />
      </div>
      <StatusBar />
    </div>
  );
}
