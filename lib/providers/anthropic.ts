import type { CorrectionResult } from '../types';
import { AIProvider } from './base';

export class AnthropicProvider extends AIProvider {
  async correctGrammar(text: string): Promise<CorrectionResult> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.settings.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: this.settings.model,
        max_tokens: 4096,
        system: this.getSystemPrompt(this.settings.language),
        messages: [
          { role: 'user', content: text },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Anthropic API error');
    }

    const data = await response.json();
    const corrected = data.content[0]?.text?.trim() || text;

    return {
      original: text,
      corrected,
      changes: this.detectChanges(text, corrected),
    };
  }

  private detectChanges(original: string, corrected: string): string[] {
    if (original === corrected) return [];
    return ['Text corrected'];
  }
}
