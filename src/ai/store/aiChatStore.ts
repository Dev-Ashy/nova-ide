import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { AIProviderConfig, Conversation, Message, AIModel } from '@shared/types';

interface AIChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  providers: AIProviderConfig[];
  activeProvider: AIProviderConfig | null;
  availableModels: AIModel[];
  isStreaming: boolean;
  isPanelOpen: boolean;
  selectedFiles: string[];

  addConversation: (title?: string) => string;
  deleteConversation: (id: string) => void;
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateLastMessage: (conversationId: string, content: string) => void;
  clearConversation: (id: string) => void;

  addProvider: (provider: AIProviderConfig) => void;
  removeProvider: (id: string) => void;
  updateProvider: (id: string, updates: Partial<AIProviderConfig>) => void;
  setActiveProvider: (id: string) => void;

  setAvailableModels: (models: AIModel[]) => void;
  setIsStreaming: (val: boolean) => void;
  togglePanel: () => void;
  setPanelOpen: (val: boolean) => void;
  addSelectedFile: (filePath: string) => void;
  removeSelectedFile: (filePath: string) => void;
  clearSelectedFiles: () => void;
}

let convCounter = 0;

const defaultProviders: AIProviderConfig[] = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    provider: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 4096,
    isActive: true,
    isDefault: true,
  },
  {
    id: 'openai',
    name: 'OpenAI',
    provider: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    temperature: 0.7,
    maxTokens: 4096,
    isActive: false,
    isDefault: false,
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    provider: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    model: 'claude-3-haiku-20240307',
    temperature: 0.7,
    maxTokens: 4096,
    isActive: false,
    isDefault: false,
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    provider: 'ollama',
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.2',
    temperature: 0.7,
    maxTokens: 4096,
    isActive: false,
    isDefault: false,
  },
];

export const useAIChatStore = create<AIChatState>()(
  immer((set, get) => ({
    conversations: [],
    activeConversationId: null,
    providers: defaultProviders,
    activeProvider: defaultProviders[0],
    availableModels: [],
    isStreaming: false,
    isPanelOpen: true,
    selectedFiles: [],

    addConversation: (title) => {
      const id = `conv-${++convCounter}`;
      const conv: Conversation = {
        id,
        title: title || `Chat ${convCounter}`,
        providerId: get().activeProvider?.id || '',
        model: get().activeProvider?.model || '',
        messages: [],
        tokensUsed: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((s) => {
        s.conversations.unshift(conv);
        s.activeConversationId = id;
      });
      return id;
    },

    deleteConversation: (id) => set((s) => {
      s.conversations = s.conversations.filter((c) => c.id !== id);
      if (s.activeConversationId === id) {
        s.activeConversationId = s.conversations[0]?.id || null;
      }
    }),

    setActiveConversation: (id) => set((s) => { s.activeConversationId = id; }),

    addMessage: (conversationId, message) => set((s) => {
      const conv = s.conversations.find((c) => c.id === conversationId);
      if (conv) {
        conv.messages.push(message);
        conv.updatedAt = new Date().toISOString();
      }
    }),

    updateLastMessage: (conversationId, content) => set((s) => {
      const conv = s.conversations.find((c) => c.id === conversationId);
      if (conv && conv.messages.length > 0) {
        const last = conv.messages[conv.messages.length - 1];
        if (last.role === 'assistant') {
          last.content = content;
        }
      }
    }),

    clearConversation: (id) => set((s) => {
      const conv = s.conversations.find((c) => c.id === id);
      if (conv) conv.messages = [];
    }),

    addProvider: (provider) => set((s) => {
      s.providers.push(provider);
    }),

    removeProvider: (id) => set((s) => {
      s.providers = s.providers.filter((p) => p.id !== id);
      if (s.activeProvider?.id === id) {
        s.activeProvider = s.providers[0] || null;
      }
    }),

    updateProvider: (id, updates) => set((s) => {
      const provider = s.providers.find((p) => p.id === id);
      if (provider) Object.assign(provider, updates);
      if (s.activeProvider?.id === id) {
        s.activeProvider = { ...s.activeProvider, ...updates };
      }
    }),

    setActiveProvider: (id) => set((s) => {
      const provider = s.providers.find((p) => p.id === id);
      if (provider) {
        s.activeProvider = provider;
        s.providers.forEach((p) => { p.isActive = p.id === id; });
      }
    }),

    setAvailableModels: (models) => set((s) => { s.availableModels = models; }),
    setIsStreaming: (val) => set((s) => { s.isStreaming = val; }),
    togglePanel: () => set((s) => { s.isPanelOpen = !s.isPanelOpen; }),
    setPanelOpen: (val) => set((s) => { s.isPanelOpen = val; }),
    addSelectedFile: (filePath) => set((s) => {
      if (!s.selectedFiles.includes(filePath)) s.selectedFiles.push(filePath);
    }),
    removeSelectedFile: (filePath) => set((s) => {
      s.selectedFiles = s.selectedFiles.filter((f) => f !== filePath);
    }),
    clearSelectedFiles: () => set((s) => { s.selectedFiles = []; }),
  }))
);
