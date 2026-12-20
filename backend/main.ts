// tinyjs backend (txiki.js, not Node): runs extract-xiso and streams its output to the page.
const IS_WIN = tjs.env.OS === 'Windows_NT';
const IS_LINUX = !IS_WIN && /linux/i.test(globalThis.navigator?.platform ?? '');
// navigator.platform in the backend comes from uname (the page's one lies on Apple Silicon).
const MAC_ARCH = /x86_64|amd64/i.test(globalThis.navigator?.platform ?? '') ? 'x64' : 'arm64';
const EXE = IS_WIN ? 'win/extract-xiso.exe' : IS_LINUX ? 'linux/extract-xiso' : `mac/${MAC_ARCH}/extract-xiso`;

const dirOf = (p: string) => p.replace(/[\\/][^\\/]*$/, '');
const urlPath = (u: URL) => decodeURIComponent(u.pathname).replace(/^\/([A-Za-z]:\/)/, '$1');

// Binaries ship in public/ → the built frontend/ folder, whose place differs per OS and in dev.
async function findExe(): Promise<string> {
  const bases = [tjs.cwd + '/public', dirOf(tjs.exePath) + '/frontend'];
  for (const rel of ['./frontend', '../frontend']) {
    try { bases.push(urlPath(new URL(rel, import.meta.url))); } catch { /* no import.meta.url in the bare binary */ }
  }
  for (const base of bases) {
    const p = `${base}/extract-xiso/${EXE}`;
    try { await tjs.stat(p); return p; } catch { /* try next */ }
  }
  throw new Error('extract-xiso binary not found');
}

// Feeds a stream's text to onLine one whole line at a time (chunks can end mid-line).
async function pumpLines(stream: ReadableStream<Uint8Array>, onLine: (line: string) => void) {
  const reader = stream.getReader();
  const dec = new TextDecoder();
  let rest = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    const parts = (rest + dec.decode(value, { stream: true })).split(/\r?\n/);
    rest = parts.pop() ?? '';
    parts.forEach(onLine);
  }
  if (rest) onLine(rest);
}

const running = new Map<string, { kill(): void }>();
let stoppedAt = 0;

async function convert(app: TinyApp, jobId: string, filePath: string, destination: string) {
  const startedAt = Date.now();
  const exe = await findExe();
  if (!IS_WIN) await tjs.chmod(exe, 0o755).catch(() => {});
  // Stop was pressed while this job was getting ready: never start the process.
  if (stoppedAt >= startedAt) throw new Error('Stopped');
  const proc = tjs.spawn([exe, '-x', filePath], {
    cwd: destination || dirOf(filePath),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  running.set(jobId, proc);
  // extract-xiso prints a line per file (thousands per game), so the page gets at most ~10 updates a second.
  let lastLine = '';
  let errorLine = '';
  let pushedAt = 0;
  const onLine = (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    lastLine = line;
    if (/error|fail|cannot|unable/i.test(line)) errorLine = line;
    const now = Date.now();
    if (now - pushedAt >= 100) {
      pushedAt = now;
      app.push('xiso:progress', { jobId, line });
    }
  };
  try {
    await Promise.all([pumpLines(proc.stdout, onLine), pumpLines(proc.stderr, onLine)]);
    const st = await proc.wait();
    if (st.exit_status === 0 && !st.term_signal) app.push('xiso:complete', { jobId });
    else app.push('xiso:error', { jobId, message: errorLine || lastLine || `extract-xiso exited with code ${st.exit_status}` });
  } finally {
    running.delete(jobId);
  }
}

export const api: Record<string, TinyApiHandler> = {
  // Returns at once; the outcome arrives as xiso:complete / xiso:error pushes.
  convert: ({ jobId, filePath, destination }, app) => {
    convert(app, jobId, filePath, destination).catch((err) =>
      app.push('xiso:error', { jobId, message: String(err?.message ?? err) }),
    );
    return true;
  },
  // Stops every running extraction and any about to start; each then reports xiso:error.
  cancel: () => {
    stoppedAt = Date.now();
    for (const proc of running.values()) {
      try { proc.kill(); } catch { /* already gone */ }
    }
    return true;
  },
  // File sizes in bytes, null where the file can't be read.
  sizes: ({ paths }: { paths: string[] }) =>
    Promise.all(paths.map((p) => tjs.stat(p).then((s: { size: number }) => s.size, () => null))),
};
