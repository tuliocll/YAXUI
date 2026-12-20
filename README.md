<img src="icon.png" alt="YAXUI icon" width="128" />

# YAXUI - Yet Another xiso UI

A tiny (~6 MB) desktop GUI for converting Xbox ISO files — because using `extract-xiso` via CLI on a boring Sunday afternoon was getting old.

Runs on **Windows** (x64), **macOS** 15+ and **Linux** (glibc 2.35+, needs `libwebkit2gtk-4.1-0`).

![Screenshot of the YAXUI interface showing a game queue with progress bars and settings options](screenshot.png)

## Download

**[→ Download the latest release](https://github.com/tuliocll/YAXUI/releases/latest)**

---

![Windows x64](https://img.shields.io/badge/Windows-x64-0078D4?logo=windows)
![macOS](https://img.shields.io/badge/macOS-arm64%20%7C%20x64-000000?logo=apple)
![Linux](https://img.shields.io/badge/Linux-x64%20%7C%20arm64-FCC624?logo=linux&logoColor=black)
![tinyjs](https://img.shields.io/badge/tinyjs-0.50-222222)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)

> ⚠️ This is not a polished, production-ready project. It was built in a single Sunday afternoon as a personal tool to scratch my own itch. Don't expect enterprise-grade code.

## What it does

Drop your Xbox `.iso` files into the queue, set a destination folder, and let it rip. The app handles the conversion job orchestration so you don't have to babysit a terminal.

Key features:

- **Conversion queue** — add multiple ISOs and process them in order
- **Sequential or parallel conversion** — run jobs one-by-one or in configurable batches
- **Per-game settings** — enable/disable individual items and set custom output folders per game
- **Real-time progress** — live feedback per job pushed from the tinyjs backend to the page
- **Stop anytime** — cancel the queue mid-run without killing the app
- **Auto-update** — checks for a new release on launch and offers to install it

The queue + UI is really the whole point here. The actual ISO extraction heavy lifting is done entirely by `extract-xiso` — I just built the interface and the job orchestration around it.

---

## Credits

All the hard work of actually extracting Xbox ISOs goes to **[extract-xiso](https://github.com/XboxDev/extract-xiso)** by the XboxDev team. This project is just a GUI wrapper and a job queue on top of their binary.

---

## Tech Stack

- **[tinyjs](https://tinyjs.app/)** — desktop shell (OS webview + txiki.js backend), handles native file dialogs and spawns the `extract-xiso` process
- **[React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)** — UI layer
- **[Tailwind CSS v4](https://tailwindcss.com/)** — styling
- **[shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)** — component primitives
- **[v0](https://v0.dev/)** — used to generate the initial UI design/components
- **[Vite](https://vite.dev/)** — bundler

---

## Running locally

Install [tinyjs](https://tinyjs.app/) (Windows: `irm https://tinyjs.app/install.ps1 | iex`, macOS/Linux: `curl -fsSL https://tinyjs.app/install | sh`), then clone the repo and install dependencies:

```bash
git clone https://github.com/tuliocll/YAXUI

cd YAXUI

npm install
```

Start in development mode (Vite with HMR inside the native window):

```bash
npm start        # tinyjs dev
```

Package for production (output in `dist/`, builds only for the OS you run it on):

```bash
npm run package  # tinyjs build
```

### Project layout

```
tinyjs.json            app config (name, version, window size, auto-update)
backend/main.ts        txiki.js backend: spawns extract-xiso, pushes progress to the page
src/                   React UI (calls tiny.dialog.* and tiny.api.call('convert', …))
public/extract-xiso/   extract-xiso binaries per OS, shipped with the app
icon.png               1024×1024 app icon (source: design/icon.svg)
```

### Releasing an update

The app checks `https://github.com/tuliocll/YAXUI/releases/latest/download/manifest.json` on launch.

1. Bump `version` in `tinyjs.json`.
2. On each OS, run `tinyjs publish --notes "what changed"`. It writes the zip/tarball and a `manifest.json` fragment to `dist/publish/`.
3. Merge the fragments into one `manifest.json` (Windows goes in the `win` block, Linux in the per-arch `linux` blocks, macOS at the top level). Never overwrite one platform's block with another's.
4. Upload the packages and `manifest.json` to a GitHub release. Make sure the URLs in the manifest point to that release's assets.

---

## Roadmap / Known Debt

- [ ] **Make parallel jobs optional** — add a toggle and job count control to the settings modal instead of always running multi-job
- [ ] **Per-job custom output paths** — allow setting an individual destination folder for each item in the queue, independent of the global output folder
- [ ] **Better error handling** — right now if `extract-xiso` fails for a job, it just marks it as "error" and moves on. It would be nice to capture the error message and display it in the UI.
- [ ] **Test the tinyjs build on Linux and macOS** — it ships the right `extract-xiso` per OS (macOS: arm64 and x64), but so far the tinyjs version has only been tested on Windows.
- [x] **Migrate to something lighter than Electron** — done with tinyjs instead of Tauri: about 6 MB instead of 150 MB+, with native dialogs and built-in auto-update.

---

## About the author

Built by **Tulio Calil**

- Website: [tuliocalil.com](https://tuliocalil.com/)

---

## License

MIT
