import type { CorrectionResult } from '../types';
import { AIProvider } from './base';

export class GroqProvider extends AIProvider {
  async correctGrammar(text: string): Promise<CorrectionResult> {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
      const error = await response.json();
      throw new Error(error.error?.message || 'Groq API error');
    }

    const data = await response.json();
    const corrected = data.choices[0]?.message?.content?.trim() || text;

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
