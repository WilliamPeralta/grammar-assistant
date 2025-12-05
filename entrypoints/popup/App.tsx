import { useState, useEffect } from 'react';
import { getSettings, saveSettings } from '@/lib/storage';
import { PROVIDER_MODELS, type Provider, type Settings, DEFAULT_SETTINGS } from '@/lib/types';

const PROVIDERS: { value: Provider; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'groq', label: 'Groq' },
  { value: 'ollama', label: 'Ollama (Local)' },
  { value: 'custom', label: 'Custom Endpoint' },
];

const LANGUAGES = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'en', label: 'English' },
  { value: 'it', label: 'Italiano' },
  { value: 'es', label: 'Espanol' },
  { value: 'fr', label: 'Francais' },
  { value: 'de', label: 'Deutsch' },
  { value: 'pt', label: 'Portugues' },
];

function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  const handleChange = (field: keyof Settings, value: string | boolean) => {
    const newSettings = { ...settings, [field]: value };

    // Reset model when provider changes
    if (field === 'provider') {
      const models = PROVIDER_MODELS[value as Provider];
      newSettings.model = models[0] || '';
    }

    setSettings(newSettings);
  };

  const handleSave = async () => {
    await saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const models = PROVIDER_MODELS[settings.provider] || [];
  const needsApiKey = settings.provider !== 'ollama';
  const needsEndpoint = settings.provider === 'custom' || settings.provider === 'ollama';

  return (
    <div className="w-[380px] bg-zinc-900 text-zinc-100 p-4">
      <h1 className="text-xl font-bold mb-4 flex items-center gap-2">
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
        Grammar Assistant
      </h1>

      <div className="space-y-4">
        {/* Provider Selection */}
        <div>
          <label className="block text-sm font-medium mb-1 text-zinc-400">AI Provider</label>
          <select
            value={settings.provider}
            onChange={(e) => handleChange('provider', e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {PROVIDERS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        {/* API Key */}
        {needsApiKey && (
          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-400">API Key</label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={settings.apiKey}
                onChange={(e) => handleChange('apiKey', e.target.value)}
                placeholder="Enter your API key"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
              >
                {showApiKey ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Custom Endpoint */}
        {needsEndpoint && (
          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-400">
              {settings.provider === 'ollama' ? 'Ollama Endpoint' : 'Custom Endpoint'}
            </label>
            <input
              type="url"
              value={settings.customEndpoint || ''}
              onChange={(e) => handleChange('customEndpoint', e.target.value)}
              placeholder={settings.provider === 'ollama' ? 'http://localhost:11434/api/chat' : 'https://api.example.com/v1/chat/completions'}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Model Selection */}
        <div>
          <label className="block text-sm font-medium mb-1 text-zinc-400">Model</label>
          {models.length > 0 ? (
            <select
              value={settings.model}
              onChange={(e) => handleChange('model', e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={settings.model}
              onChange={(e) => handleChange('model', e.target.value)}
              placeholder="Enter model name"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          )}
        </div>

        {/* Language */}
        <div>
          <label className="block text-sm font-medium mb-1 text-zinc-400">Correction Language</label>
          <select
            value={settings.language}
            onChange={(e) => handleChange('language', e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>

        {/* Show Icon Toggle */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-zinc-400">Show icon in text fields</label>
          <button
            type="button"
            onClick={() => handleChange('showIcon', !settings.showIcon)}
            className={`relative w-11 h-6 rounded-full transition-colors ${settings.showIcon ? 'bg-blue-600' : 'bg-zinc-700'}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${settings.showIcon ? 'translate-x-5' : ''}`}
            />
          </button>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          {saved ? 'Saved!' : 'Save Settings'}
        </button>

        {/* Shortcut Info */}
        <div className="text-xs text-zinc-500 text-center pt-2 border-t border-zinc-800">
          Press <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded">Alt+G</kbd> (Mac: <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded">Ctrl+G</kbd>) to correct text
        </div>
      </div>
    </div>
  );
}

export default App;
