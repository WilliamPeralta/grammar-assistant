import type { CorrectionResult, Settings } from '../types';

export abstract class AIProvider {
  protected settings: Settings;

  constructor(settings: Settings) {
    this.settings = settings;
  }

  protected getSystemPrompt(language: string): string {
    const langInstruction = language === 'auto'
      ? 'Detect the language automatically and correct in the same language.'
      : `Correct the text in ${language}.`;

    return `You are a grammar correction assistant. ${langInstruction}

Rules:
- Fix grammar, spelling, and punctuation errors
- Maintain the original meaning and tone
- Do not add or remove content
- Return ONLY the corrected text, nothing else
- If the text is already correct, return it as-is`;
  }

  abstract correctGrammar(text: string): Promise<CorrectionResult>;
}

export function createProvider(settings: Settings): AIProvider {
  switch (settings.provider) {
    case 'openai':
      return new (require('./openai').OpenAIProvider)(settings);
    case 'anthropic':
      return new (require('./anthropic').AnthropicProvider)(settings);
    case 'gemini':
      return new (require('./gemini').GeminiProvider)(settings);
    case 'groq':
      return new (require('./groq').GroqProvider)(settings);
    case 'ollama':
      return new (require('./ollama').OllamaProvider)(settings);
    case 'custom':
      return new (require('./custom').CustomProvider)(settings);
    default:
      throw new Error(`Unknown provider: ${settings.provider}`);
  }
}
