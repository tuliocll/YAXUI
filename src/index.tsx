import { createRoot } from 'react-dom/client';
import './App.css';

import App from './App';
import { t } from './i18n';
import { loadPrefs } from './lib/prefs';

// Theme and language first, so the window never paints in the wrong ones.
await loadPrefs();

const container = document.getElementById('root') as HTMLElement;
const root = createRoot(container);
root.render(<App />);

// "update.auto" in tinyjs.json checks on launch (packaged builds only); the prompt is ours.
tiny.api.on('update-available', async ({ latest, notes }) => {
  const ok = await tiny.dialog.confirm(t('update.title', { version: latest }), {
    detail: notes ?? t('update.detail'),
    ok: t('update.ok'),
    cancel: t('update.cancel'),
  });
  if (ok) await tiny.api.call('update.install');
});
