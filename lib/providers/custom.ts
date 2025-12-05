import type { CorrectionResult } from '../types';
import { AIProvider } from './base';

export class CustomProvider extends AIProvider {
  async correctGrammar(text: string): Promise<CorrectionResult> {
    if (!this.settings.customEndpoint) {
      throw new Error('Custom endpoint is required');
    }

    const response = await fetch(this.settings.customEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.settings.apiKey}`,
      },
      body: JSON.stringify({
        model: this.settings.model,
        messages: [
          { role: 'system', content: this.getSystemPrompt(this.settings.language) },
          { role: 'user', content: text },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Custom API error');
    }

    const data = await response.json();
    // Try OpenAI-compatible format first
    const corrected = data.choices?.[0]?.message?.content?.trim()
      || data.content?.[0]?.text?.trim()
      || data.message?.content?.trim()
      || text;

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
