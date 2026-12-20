import { useState, useCallback, useRef, useEffect } from 'react';
import type { Game, GameStatus } from '../lib/types';
import type { ConversionSettings } from '../components/settings-modal';
import { t } from '../i18n';

function extractFileName(filePath: string): string {
  const segments = filePath.replace(/\\/g, '/').split('/');
  const file = segments[segments.length - 1] || filePath;
  return file.replace(/\.iso$/i, '');
}

export function useGameQueue() {
  const [games, setGames] = useState<Game[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [destination, setDestination] = useState('');
  const [settings, setSettings] = useState<ConversionSettings>({
    parallelEnabled: false,
    parallelCount: 2,
  });
  const cancelRef = useRef(false);
  // The queue as last rendered: the conversion loop reads it so removals and unchecks mid-run count.
  const gamesRef = useRef(games);
  gamesRef.current = games;

  const patchGame = useCallback((id: string, patch: Partial<Game>) => {
    setGames((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);

  const addGames = useCallback((paths: string[]) => {
    const isos = paths.filter((p) => /\.iso$/i.test(p));
    if (isos.length === 0) return;
    setGames((prev) => {
      const known = new Set(prev.map((g) => g.filePath));
      const fresh = [...new Set(isos)].filter((p) => !known.has(p));
      return [
        ...prev,
        ...fresh.map((filePath) => ({
          id: crypto.randomUUID(),
          name: extractFileName(filePath),
          filePath,
          size: null,
          status: 'queued' as GameStatus,
          detail: '',
          enabled: true,
          customDestination: '',
        })),
      ];
    });
    tiny.api.call('sizes', { paths: isos }).then((sizes: (number | null)[]) => {
      const byPath = new Map(isos.map((p, i) => [p, sizes[i]]));
      setGames((prev) =>
        prev.map((g) => (byPath.has(g.filePath) ? { ...g, size: byPath.get(g.filePath) ?? null } : g)),
      );
    }, () => { /* sizes stay "—" */ });
  }, []);

  // Files dropped anywhere on the window; the bridge gives real paths.
  useEffect(() => tiny.win.onDrop(addGames), [addGames]);

  // Parallel options survive restarts, like theme and language.
  useEffect(() => {
    tiny.store.get('conversion').then((s: Partial<ConversionSettings> | null) => {
      if (typeof s?.parallelEnabled === 'boolean' && Number.isInteger(s.parallelCount))
        setSettings({ parallelEnabled: s.parallelEnabled, parallelCount: Math.min(8, Math.max(2, s.parallelCount!)) });
    }, () => {});
  }, []);
  const saveSettings = useCallback((s: ConversionSettings) => {
    setSettings(s);
    tiny.store.set('conversion', s).catch(() => { /* kept for this session anyway */ });
  }, []);

  const browseGames = useCallback(async () => {
    const paths = await tiny.dialog.openFiles({ types: ['iso'] });
    if (paths) addGames(paths);
  }, [addGames]);

  const removeGame = useCallback((id: string) => {
    setGames((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const toggleGame = useCallback((id: string) => {
    setGames((prev) =>
      prev.map((g) => (g.id === id ? { ...g, enabled: !g.enabled } : g)),
    );
  }, []);

  const setCustomDestination = useCallback(
    (id: string, customDestination: string) => patchGame(id, { customDestination }),
    [patchGame],
  );

  const clearCompleted = useCallback(() => {
    setGames((prev) => prev.filter((g) => g.status !== 'completed'));
  }, []);

  const clearAll = useCallback(async () => {
    const ok = await tiny.dialog.confirm(t('clearAll.title'), {
      detail: t('clearAll.detail'),
      ok: t('clearAll.ok'),
      cancel: t('clearAll.cancel'),
    });
    if (ok) setGames([]);
  }, []);

  const convertSingleGame = useCallback(
    async (game: Game): Promise<void> => {
      if (cancelRef.current) return;
      patchGame(game.id, { status: 'converting', detail: '' });

      // Subscribe before starting: tinyjs drops pushes that arrive before a listener exists.
      const jobId = `${game.id}-${Date.now()}`;
      await new Promise<void>((resolve) => {
        const unsubs: Array<() => void> = [];
        const finish = (patch: Partial<Game>) => {
          unsubs.forEach((fn) => fn());
          patchGame(game.id, patch);
          resolve();
        };
        const fail = (message: string) =>
          // A stopped job goes back to the queue instead of showing an error.
          finish(
            cancelRef.current
              ? { status: 'queued', detail: '' }
              : { status: 'error', detail: message },
          );

        unsubs.push(
          tiny.api.on('xiso:progress', (d: { jobId: string; line: string }) => {
            if (d.jobId === jobId) patchGame(game.id, { detail: d.line });
          }),
          tiny.api.on('xiso:complete', (d: { jobId: string }) => {
            if (d.jobId === jobId) finish({ status: 'completed', detail: '' });
          }),
          tiny.api.on('xiso:error', (d: { jobId: string; message: string }) => {
            if (d.jobId === jobId) fail(d.message);
          }),
        );

        tiny.api
          .call('convert', {
            jobId,
            filePath: game.filePath,
            destination: game.customDestination || destination,
          })
          .catch((err: string) => fail(String(err)));
      });
    },
    [destination, patchGame],
  );

  const startConversion = useCallback(async () => {
    setIsConverting(true);
    cancelRef.current = false;

    // A pool: each slot takes the next pending game from the live queue as soon as it is free.
    // `taken` keeps a game from running twice in one run (a failed one waits for the next Convert).
    const taken = new Set<string>();
    const next = () =>
      gamesRef.current.find(
        (g) => g.enabled && (g.status === 'queued' || g.status === 'error') && !taken.has(g.id),
      );
    const slot = async () => {
      for (let game = next(); game && !cancelRef.current; game = next()) {
        taken.add(game.id);
        // eslint-disable-next-line no-await-in-loop
        await convertSingleGame(game);
      }
    };
    const slots = settings.parallelEnabled ? settings.parallelCount : 1;
    await Promise.all(Array.from({ length: slots }, slot));

    setIsConverting(false);
    setIsStopping(false);
  }, [settings, convertSingleGame]);

  const stopConversion = useCallback(() => {
    setIsStopping(true);
    cancelRef.current = true;
    tiny.api.call('cancel');
  }, []);

  const totalSize = games.reduce((acc, g) => acc + (g.size ?? 0), 0);
  const completedCount = games.filter((g) => g.status === 'completed').length;
  const pendingCount = games.filter(
    (g) => (g.status === 'queued' || g.status === 'error') && g.enabled,
  ).length;
  const convertingCount = games.filter((g) => g.status === 'converting').length;

  return {
    games,
    isConverting,
    isStopping,
    destination,
    setDestination,
    settings,
    setSettings: saveSettings,
    browseGames,
    removeGame,
    toggleGame,
    setCustomDestination,
    clearCompleted,
    clearAll,
    startConversion,
    stopConversion,
    totalSize,
    completedCount,
    pendingCount,
    convertingCount,
  };
}
