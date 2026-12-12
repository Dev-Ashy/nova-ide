import type { AIProviderConfig, Message, AIModel } from '@shared/types';

export interface AIStreamChunk {
  content: string;
  done: boolean;
  error?: string;
}

export abstract class BaseAIProvider {
  protected config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
  }

  abstract getApiKey(): Promise<string | null>;
  abstract listModels(): Promise<AIModel[]>;
  abstract chat(messages: Message[], onChunk: (chunk: AIStreamChunk) => void, signal?: AbortSignal): Promise<void>;

  protected async makeRequest(path: string, body: any, signal?: AbortSignal): Promise<Response> {
    const apiKey = await this.getApiKey();
    const baseUrl = this.config.baseUrl || '';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    };

    if (this.config.provider === 'openrouter') {
      headers['HTTP-Referer'] = 'https://nova-ide.dev';
      headers['X-Title'] = 'Nova IDE';
    }

    return fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal,
    });
  }
}
