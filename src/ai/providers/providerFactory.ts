import type { AIProviderConfig } from '@shared/types';
import { BaseAIProvider } from './baseProvider';
import { OpenRouterProvider } from './openRouterProvider';
import { OllamaProvider } from './ollamaProvider';

export function createProvider(config: AIProviderConfig): BaseAIProvider | null {
  switch (config.provider) {
    case 'openrouter':
      return new OpenRouterProvider(config);
    case 'openai':
      return new OpenRouterProvider({ ...config, baseUrl: config.baseUrl || 'https://api.openai.com/v1' });
    case 'anthropic':
      return new OpenRouterProvider({ ...config, baseUrl: config.baseUrl || 'https://api.anthropic.com/v1' });
    case 'ollama':
      return new OllamaProvider(config);
    case 'lmstudio':
      return new OllamaProvider(config);
    default:
      return new OpenRouterProvider(config);
  }
}
