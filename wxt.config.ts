import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Grammar Assistant',
    description: 'AI-powered grammar correction for any text field',
    permissions: ['storage', 'activeTab'],
    host_permissions: [
      '<all_urls>',
      'http://localhost:*/*',
      'http://127.0.0.1:*/*',
    ],
    commands: {
      'correct-grammar': {
        suggested_key: {
          default: 'Alt+G',
          mac: 'MacCtrl+G',
        },
        description: 'Correct grammar in selected text',
      },
    },
  },
});
