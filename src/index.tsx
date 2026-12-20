import { createRoot } from 'react-dom/client';
import './App.css';

import App from './App';

const container = document.getElementById('root') as HTMLElement;
const root = createRoot(container);
root.render(<App />);

// "update.auto" in tinyjs.json checks on launch (packaged builds only); the prompt is ours.
tiny.api.on('update-available', async ({ latest, notes }) => {
  const ok = await tiny.dialog.confirm(`YAXUI ${latest} disponível`, {
    detail: notes ?? 'Instalar agora? O app será reiniciado.',
    ok: 'Atualizar',
    cancel: 'Depois',
  });
  if (ok) await tiny.api.call('update.install');
});
