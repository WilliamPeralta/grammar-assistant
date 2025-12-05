# Grammar Assistant - Piano del Progetto

## Panoramica

Estensione browser cross-browser per la correzione grammaticale tramite AI.

**Framework:** WXT (Web Extension Tools) + React
**Browser supportati:** Chrome, Firefox, Edge, Safari

---

## Funzionalita Principali

### 1. Correzione Grammaticale
- Icona nell'area di testo per attivare la correzione
- Shortcut tastiera configurabile (default: `Ctrl+Shift+G` / `Cmd+Shift+G`)
- Selezione testo + click destro per correggere
- Correzione automatica del testo selezionato o dell'intero campo

### 2. Panel Impostazioni (Popup)
- Selezione provider AI:
  - OpenAI (GPT-4, GPT-3.5)
  - Anthropic (Claude)
  - Google (Gemini)
  - Groq
  - Ollama (locale)
  - Custom endpoint
- Campo per API key/token
- Selezione modello
- Lingua target per correzione
- Shortcut tastiera personalizzabile

### 3. UI/UX
- Icona flottante accanto ai campi di testo
- Loading spinner durante la correzione
- Preview diff prima di applicare
- Notifiche toast per feedback

---

## Architettura

```
grammar-assistant/
├── entrypoints/
│   ├── background.ts        # Service worker - gestione API calls
│   ├── content.ts           # Content script - iniezione UI
│   ├── popup/               # Popup React app
│   │   ├── index.html
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   └── components/
│   │       ├── Settings.tsx
│   │       ├── ProviderSelect.tsx
│   │       └── ApiKeyInput.tsx
│   └── options/             # Pagina opzioni (opzionale)
├── components/              # Componenti React condivisi
│   ├── GrammarIcon.tsx      # Icona flottante
│   ├── CorrectionModal.tsx  # Modal preview correzione
│   └── Toast.tsx            # Notifiche
├── lib/
│   ├── providers/           # Adapter per AI providers
│   │   ├── base.ts
│   │   ├── openai.ts
│   │   ├── anthropic.ts
│   │   ├── gemini.ts
│   │   ├── groq.ts
│   │   └── ollama.ts
│   ├── storage.ts           # Wrapper browser.storage
│   └── grammar.ts           # Logica correzione
├── assets/
│   └── icon.svg
├── public/
│   └── icon/
│       ├── 16.png
│       ├── 32.png
│       ├── 48.png
│       └── 128.png
└── docs/
    └── PLAN.md
```

---

## Flusso di Funzionamento

### Correzione via Icona
1. Content script rileva focus su textarea/input[type=text]/contenteditable
2. Mostra icona flottante accanto al campo
3. Utente clicca icona
4. Content script invia messaggio a background con testo
5. Background chiama API del provider configurato
6. Background ritorna testo corretto
7. Content script mostra modal con diff
8. Utente conferma -> testo sostituito

### Correzione via Shortcut
1. Utente seleziona testo (opzionale)
2. Preme shortcut tastiera
3. Stesso flusso da step 4

---

## Storage Schema

```typescript
interface Settings {
  provider: 'openai' | 'anthropic' | 'gemini' | 'groq' | 'ollama' | 'custom';
  apiKey: string;
  model: string;
  language: string;        // 'auto' | 'en' | 'it' | 'es' | etc
  shortcut: string;        // default: 'Ctrl+Shift+G'
  showIcon: boolean;       // mostra icona nei campi testo
  autoCorrect: boolean;    // correggi senza preview
  customEndpoint?: string; // per provider custom
}
```

---

## Step di Implementazione

### Fase 1: Setup Base
- [x] Inizializzare progetto WXT con React
- [ ] Configurare manifest con permessi necessari
- [ ] Setup Tailwind CSS per styling
- [ ] Creare icone estensione

### Fase 2: Popup Settings
- [ ] Creare UI popup con form impostazioni
- [ ] Implementare storage wrapper
- [ ] Aggiungere selezione provider
- [ ] Aggiungere input API key con toggle visibilita
- [ ] Aggiungere selezione modello dinamica

### Fase 3: Background Service
- [ ] Implementare adapter base provider
- [ ] Implementare provider OpenAI
- [ ] Implementare provider Anthropic
- [ ] Implementare provider Gemini
- [ ] Implementare provider Groq
- [ ] Implementare provider Ollama
- [ ] Gestire messaggi da content script

### Fase 4: Content Script
- [ ] Rilevare campi di testo nella pagina
- [ ] Iniettare icona flottante
- [ ] Gestire shortcut tastiera
- [ ] Comunicare con background
- [ ] Mostrare modal correzione
- [ ] Applicare correzione al campo

### Fase 5: Polish
- [ ] Aggiungere animazioni/transizioni
- [ ] Gestire errori con messaggi user-friendly
- [ ] Testare su diversi siti
- [ ] Ottimizzare performance

### Fase 6: Build & Publish
- [ ] Build per Chrome
- [ ] Build per Firefox
- [ ] Build per Edge
- [ ] Preparare asset per store

---

## Comandi Utili

```bash
# Sviluppo Chrome
npm run dev

# Sviluppo Firefox
npm run dev:firefox

# Build produzione Chrome
npm run build

# Build produzione Firefox
npm run build:firefox

# Crea ZIP per pubblicazione
npm run zip
npm run zip:firefox
```

---

## Permessi Richiesti

```json
{
  "permissions": [
    "storage",
    "activeTab"
  ],
  "host_permissions": [
    "<all_urls>"
  ]
}
```

---

## Note Tecniche

- **WXT** gestisce automaticamente la compatibilita cross-browser
- Le API keys sono salvate in `browser.storage.local` (non sincronizzato per sicurezza)
- Il content script usa Shadow DOM per isolare lo stile
- Le chiamate API passano dal background per evitare CORS
