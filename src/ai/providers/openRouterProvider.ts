import { BaseAIProvider, AIStreamChunk } from './baseProvider';
import type { AIProviderConfig, Message, AIModel } from '@shared/types';

export class OpenRouterProvider extends BaseAIProvider {
  constructor(config: AIProviderConfig) {
    super(config);
  }

  async getApiKey(): Promise<string | null> {
    const api = (window as any).electronAPI;
    if (api?.ai?.getApiKey) {
      return api.ai.getApiKey('openrouter');
    }
    return this.config.apiKey || null;
  }

  async listModels(): Promise<AIModel[]> {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models');
      const data = await response.json();
      return (data.data || []).map((model: any) => ({
        id: model.id,
        name: model.name || model.id,
        provider: 'openrouter',
        contextLength: model.context_length || 4096,
        pricing: {
          prompt: model.pricing?.prompt || 0,
          completion: model.pricing?.completion || 0,
        },
        isFree: parseFloat(model.pricing?.prompt || '0') === 0 && parseFloat(model.pricing?.completion || '0') === 0,
        capabilities: [],
      }));
    } catch {
      return [];
    }
  }

  async chat(messages: Message[], onChunk: (chunk: AIStreamChunk) => void, signal?: AbortSignal): Promise<void> {
    try {
      const apiKey = await this.getApiKey();
      if (!apiKey) {
        onChunk({ content: '', done: true, error: 'API key not configured. Please add your OpenRouter API key in settings.' });
        return;
      }

      const response = await this.makeRequest(
        '/chat/completions',
        {
          model: this.config.model,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens,
          stream: true,
        },
        signal
      );

      if (!response.ok) {
        const errorBody = await response.text();
        onChunk({ content: '', done: true, error: `API Error (${response.status}): ${errorBody}` });
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        onChunk({ content: '', done: true, error: 'No response body' });
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            if (data === '[DONE]') {
              onChunk({ content: '', done: true });
              return;
            }
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || '';
              if (content) {
                onChunk({ content, done: false });
              }
              if (parsed.choices?.[0]?.finish_reason === 'stop') {
                onChunk({ content: '', done: true });
                return;
              }
            } catch {}
          }
        }
      }
      onChunk({ content: '', done: true });
    } catch (err: any) {
      if (err.name === 'AbortError') {
        onChunk({ content: '', done: true, error: 'Request cancelled' });
      } else {
        onChunk({ content: '', done: true, error: err.message || 'Unknown error' });
      }
    }
  }
}
