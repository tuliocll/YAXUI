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
  throw new Error('extract-xiso não encontrado');
}

async function pump(stream: ReadableStream<Uint8Array>, onText: (t: string) => void) {
  const reader = stream.getReader();
  const dec = new TextDecoder();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    onText(dec.decode(value, { stream: true }));
  }
}

async function convert(app: TinyApp, jobId: string, filePath: string, destination: string) {
  const exe = await findExe();
  if (!IS_WIN) await tjs.chmod(exe, 0o755).catch(() => {});
  const proc = tjs.spawn([exe, '-x', filePath], {
    cwd: destination || dirOf(filePath),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const progress = (text: string) => app.push('xiso:progress', { jobId, text });
  await Promise.all([pump(proc.stdout, progress), pump(proc.stderr, progress)]);
  const st = await proc.wait();
  if (st.exit_status === 0 && !st.term_signal) app.push('xiso:complete', { jobId });
  else app.push('xiso:error', { jobId, message: `Processo encerrado com código ${st.exit_status}` });
}

export const api: Record<string, TinyApiHandler> = {
  // Returns at once; the outcome arrives as xiso:complete / xiso:error pushes.
  convert: ({ jobId, filePath, destination }, app) => {
    convert(app, jobId, filePath, destination).catch((err) =>
      app.push('xiso:error', { jobId, message: String(err?.message ?? err) }),
    );
    return true;
  },
};
