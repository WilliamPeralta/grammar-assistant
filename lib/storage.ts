import { storage } from '#imports';
import { DEFAULT_SETTINGS, type Settings } from './types';

const SETTINGS_KEY = 'local:settings';

export async function getSettings(): Promise<Settings> {
  const stored = await storage.getItem<Settings>(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  const current = await getSettings();
  await storage.setItem(SETTINGS_KEY, { ...current, ...settings });
}

export async function clearSettings(): Promise<void> {
  await storage.removeItem(SETTINGS_KEY);
}

export function watchSettings(callback: (settings: Settings) => void): () => void {
  return storage.watch<Settings>(SETTINGS_KEY, (newValue) => {
    callback({ ...DEFAULT_SETTINGS, ...newValue });
  });
}
