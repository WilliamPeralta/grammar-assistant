import type { CorrectionResult } from '../types';
import { AIProvider } from './base';

export class OllamaProvider extends AIProvider {
  async correctGrammar(text: string): Promise<CorrectionResult> {
    const endpoint = this.settings.customEndpoint || 'http://localhost:11434/api/chat';

    const requestBody = {
      model: this.settings.model || 'llama3.2',
      messages: [
        { role: 'user', content: text },
      ],
      system: this.getSystemPrompt(this.settings.language),
      stream: false,
    };

    console.log('[Grammar Assistant] Calling Ollama:', endpoint, requestBody);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Grammar Assistant] Ollama error:', response.status, errorText);
      throw new Error(`Ollama API error (${response.status}): ${errorText || 'Make sure Ollama is running'}`);
    }

    const data = await response.json();
    console.log('[Grammar Assistant] Ollama response:', data);

    const corrected = data.message?.content?.trim() || text;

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
