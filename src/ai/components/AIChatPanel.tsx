import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Send, X, Plus, Trash2, Settings, Paperclip, Bot, User, Copy, Check,
  ChevronDown, ChevronRight, Loader2, AlertCircle, StopCircle, MessageSquare,
} from 'lucide-react';
import { useAppStore } from '@app/store/appStore';
import { useAIChatStore } from '../store/aiChatStore';
import { createProvider } from '../providers/providerFactory';
import type { Message } from '@shared/types';

function AIMessageBubble({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
        isUser ? 'bg-primary/20' : isSystem ? 'bg-accent-orange/20' : 'bg-accent-cyan/20'
      }`}>
        {isUser ? <User size={14} className="text-primary" /> : <Bot size={14} className="text-accent-cyan" />}
      </div>
      <div className={`group relative max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-3 py-2 rounded-lg text-xs leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-primary/20 text-gray-200 rounded-tr-sm'
            : 'bg-surface-300/40 text-gray-300 rounded-tl-sm'
        }`}>
          {message.content}
        </div>
        <button
          onClick={handleCopy}
          className="absolute -bottom-4 right-0 p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-glass-hover transition-all"
        >
          {copied ? <Check size={10} className="text-accent-green" /> : <Copy size={10} className="text-gray-500" />}
        </button>
      </div>
    </div>
  );
}

export function AIChatPanel() {
  const { showAIChat, toggleAIChat } = useAppStore();
  const {
    conversations, activeConversationId, activeProvider, providers,
    addConversation, addMessage, updateLastMessage, setActiveConversation,
    setActiveProvider, deleteConversation, isStreaming, setIsStreaming,
    clearConversation, selectedFiles, addSelectedFile, removeSelectedFile, clearSelectedFiles,
  } = useAIChatStore();

  const [input, setInput] = useState('');
  const [providerConfig, setProviderConfig] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeConv = conversations.find((c) => c.id === activeConversationId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || isStreaming || !activeProvider) return;

    let convId = activeConversationId;
    if (!convId) {
      convId = addConversation(input.slice(0, 50));
    }

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input,
      createdAt: new Date().toISOString(),
    };

    addMessage(convId, userMessage);
    setInput('');
    setIsStreaming(true);

    const provider = createProvider(activeProvider);
    if (!provider) {
      setIsStreaming(false);
      return;
    }

    const conv = useAIChatStore.getState().conversations.find((c) => c.id === convId);
    const history = conv?.messages.slice(-20) || [];

    const assistantMessage: Message = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: '',
    };
    addMessage(convId, assistantMessage);

    let fullContent = '';
    abortRef.current = new AbortController();

    try {
      await provider.chat(
        history,
        (chunk) => {
          if (chunk.error) {
            fullContent += `\n\n[Error: ${chunk.error}]`;
            updateLastMessage(convId, fullContent);
            if (chunk.done) setIsStreaming(false);
            return;
          }
          fullContent += chunk.content;
          updateLastMessage(convId, fullContent);
          if (chunk.done) setIsStreaming(false);
        },
        abortRef.current.signal
      );
    } catch {
      setIsStreaming(false);
    }
  }, [input, isStreaming, activeProvider, activeConversationId]);

  const handleStop = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    for (const file of files) {
      const api = (window as any).electronAPI;
      if (api?.file?.readFile && file.path) {
        const content = await api.file.readFile(file.path);
        addSelectedFile(file.path);

        const fileMsg: Message = {
          id: `file-${Date.now()}`,
          role: 'user',
          content: `[File: ${file.name}]\n\`\`\`\n${content.slice(0, 5000)}\n\`\`\``,
        };
        const convId = activeConversationId || addConversation(`File: ${file.name}`);
        addMessage(convId, fileMsg);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: '100%', opacity: 1 }}
        exit={{ width: 0, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="h-full bg-[var(--bg-secondary)] border-l border-[var(--border-primary)] flex flex-col"
      >
        <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-primary)]">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-primary" />
            <span className="text-xs font-semibold text-gray-200">AI Assistant</span>
            {activeProvider && (
              <span className="badge-info text-[9px]">{activeProvider.provider}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setProviderConfig(!providerConfig)} className="icon-button" title="Configure AI">
              <Settings size={14} />
            </button>
            <button onClick={toggleAIChat} className="icon-button" title="Close">
              <X size={14} />
            </button>
          </div>
        </div>

        {providerConfig && (
          <div className="p-3 border-b border-[var(--border-primary)] bg-surface-300/20 space-y-2">
            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">AI Provider</div>
            {providers.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveProvider(p.id)}
                className={`flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded-md transition-colors ${
                  activeProvider?.id === p.id ? 'bg-primary/20 text-primary' : 'text-gray-400 hover:bg-glass-hover'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${activeProvider?.id === p.id ? 'bg-primary' : 'bg-gray-600'}`} />
                {p.name}
              </button>
            ))}
            <div className="pt-2 border-t border-glass-border">
              <div className="text-[10px] text-gray-500 mb-1">Model</div>
              <input
                type="text"
                value={activeProvider?.model || ''}
                onChange={(e) => activeProvider && setActiveProvider(activeProvider.id)}
                placeholder="e.g., openai/gpt-4o-mini"
                className="glass-input w-full text-xs"
              />
            </div>
            <div className="pt-2 border-t border-glass-border">
              <div className="text-[10px] text-gray-500 mb-1">API Key</div>
              <input
                type="password"
                placeholder="Enter your API key"
                className="glass-input w-full text-xs"
                onBlur={async (e) => {
                  if (e.target.value && activeProvider) {
                    const api = (window as any).electronAPI;
                    if (api?.ai?.saveApiKey) {
                      await api.ai.saveApiKey(activeProvider.provider, e.target.value);
                    }
                  }
                }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-3 space-y-4" onDragOver={handleDragOver} onDrop={handleDrop}>
          {(!activeConv || activeConv.messages.length === 0) ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Sparkles size={32} className="text-primary/30 mb-3" />
              <p className="text-sm text-gray-500 mb-1">AI Assistant</p>
              <p className="text-xs text-gray-600 max-w-[200px]">
                Ask me to write code, fix bugs, explain concepts, or generate documentation.
              </p>
              <p className="text-[10px] text-gray-700 mt-4">Drag & drop files here to include them in context</p>
              <div className="flex gap-2 mt-4">
                {['Write a React component', 'Explain this code', 'Fix the bug', 'Write tests'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="text-[10px] px-2 py-1 rounded-full bg-glass hover:bg-glass-hover text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeConv?.messages.map((msg) => (
              <AIMessageBubble key={msg.id} message={msg} />
            ))
          )}

          {isStreaming && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Loader2 size={12} className="animate-spin" />
              Generating...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 border-t border-[var(--border-primary)]">
          {selectedFiles.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {selectedFiles.map((f) => (
                <span key={f} className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  <Paperclip size={10} />
                  {f.split('\\').pop()}
                  <X size={10} className="cursor-pointer" onClick={() => removeSelectedFile(f)} />
                </span>
              ))}
            </div>
          )}
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={activeProvider ? `Ask AI (${activeProvider.model})...` : 'Configure an AI provider...'}
                className="glass-input w-full text-xs pr-8 py-2"
                disabled={isStreaming}
              />
              <button
                onClick={() => { const input = document.querySelector('input'); input?.click(); }}
                className="absolute right-2 top-1/2 -translate-y-1/2 icon-button"
              >
                <Paperclip size={12} />
              </button>
            </div>
            {isStreaming ? (
              <button onClick={handleStop} className="glass-button bg-accent-red/20 hover:bg-accent-red/30 border-accent-red/30 flex items-center gap-1">
                <StopCircle size={14} />
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={!input.trim() || !activeProvider}
                className="glass-button-primary flex items-center gap-1"
              >
                <Send size={14} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
