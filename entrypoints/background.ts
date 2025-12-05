import { getSettings } from '@/lib/storage';
import { correctText } from '@/lib/providers';
import { defineBackground } from '#imports';

export default defineBackground(() => {
  // Handle messages from content script
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'CORRECT_GRAMMAR') {
      handleCorrection(message.text)
        .then(sendResponse)
        .catch((error) => sendResponse({ error: error.message }));
      return true; // Keep channel open for async response
    }
  });

  // Handle keyboard shortcut
  browser.commands.onCommand.addListener(async (command) => {
    if (command === 'correct-grammar') {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) {
        try {
          await browser.tabs.sendMessage(tab.id, { type: 'TRIGGER_CORRECTION' });
        } catch (error) {
          // Content script not loaded on this page, ignore
          console.log('[Grammar Assistant] Content script not available on this page');
        }
      }
    }
  });
});

async function handleCorrection(text: string) {
  console.log('[Grammar Assistant] Received correction request:', text.substring(0, 50) + '...');

  const settings = await getSettings();
  console.log('[Grammar Assistant] Using provider:', settings.provider, 'model:', settings.model);

  if (!settings.apiKey && settings.provider !== 'ollama') {
    throw new Error('Please configure your API key in the extension settings');
  }

  if (!text?.trim()) {
    throw new Error('No text to correct');
  }

  try {
    const result = await correctText(settings, text);
    console.log('[Grammar Assistant] Correction result:', result);
    return result;
  } catch (error) {
    console.error('[Grammar Assistant] Correction error:', error);
    throw error;
  }
}
