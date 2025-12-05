import type { CorrectionResult } from '../types';
import { AIProvider } from './base';

export class GeminiProvider extends AIProvider {
  async correctGrammar(text: string): Promise<CorrectionResult> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.settings.model}:generateContent?key=${this.settings.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: `${this.getSystemPrompt(this.settings.language)}\n\nText to correct:\n${text}` },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Gemini API error');
    }

    const data = await response.json();
    const corrected = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text;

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
