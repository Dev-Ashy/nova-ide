import { BaseAIProvider, AIStreamChunk } from './baseProvider';
import type { AIProviderConfig, Message, AIModel } from '@shared/types';

export class OllamaProvider extends BaseAIProvider {
  constructor(config: AIProviderConfig) {
    super(config);
  }

  async getApiKey(): Promise<string | null> {
    return null; // Ollama doesn't require API key
  }

  async listModels(): Promise<AIModel[]> {
    try {
      const response = await fetch(`${this.config.baseUrl || 'http://localhost:11434'}/api/tags`);
      const data = await response.json();
      return (data.models || []).map((model: any) => ({
        id: model.name,
        name: model.name,
        provider: 'ollama',
        contextLength: 4096,
        pricing: { prompt: 0, completion: 0 },
        isFree: true,
        capabilities: [],
      }));
    } catch {
      return [];
    }
  }

  async chat(messages: Message[], onChunk: (chunk: AIStreamChunk) => void, signal?: AbortSignal): Promise<void> {
    try {
      const response = await fetch(`${this.config.baseUrl || 'http://localhost:11434'}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.config.model,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          stream: true,
          options: {
            temperature: this.config.temperature,
            num_predict: this.config.maxTokens,
          },
        }),
        signal,
      });

      if (!response.ok) {
        onChunk({ content: '', done: true, error: `Ollama Error (${response.status}): Is Ollama running?` });
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            const content = parsed.message?.content || '';
            if (content) onChunk({ content, done: false });
            if (parsed.done) {
              onChunk({ content: '', done: true });
              return;
            }
          } catch {}
        }
      }
      onChunk({ content: '', done: true });
    } catch (err: any) {
      onChunk({ content: '', done: true, error: err.message || 'Ollama connection failed' });
    }
  }
}
