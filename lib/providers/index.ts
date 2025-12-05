import type { Settings, CorrectionResult } from '../types';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { GeminiProvider } from './gemini';
import { GroqProvider } from './groq';
import { OllamaProvider } from './ollama';
import { CustomProvider } from './custom';
import type { AIProvider } from './base';

export function createProvider(settings: Settings): AIProvider {
  switch (settings.provider) {
    case 'openai':
      return new OpenAIProvider(settings);
    case 'anthropic':
      return new AnthropicProvider(settings);
    case 'gemini':
      return new GeminiProvider(settings);
    case 'groq':
      return new GroqProvider(settings);
    case 'ollama':
      return new OllamaProvider(settings);
    case 'custom':
      return new CustomProvider(settings);
    default:
      throw new Error(`Unknown provider: ${settings.provider}`);
  }
}

export async function correctText(settings: Settings, text: string): Promise<CorrectionResult> {
  const provider = createProvider(settings);
  return provider.correctGrammar(text);
}

export type { AIProvider };
