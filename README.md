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

Drop your Xbox `.iso` files on the window, hit Convert, and let it rip. The app handles the conversion job orchestration so you don't have to babysit a terminal.

Key features:

- **Drag & drop** — drop one or many `.iso` files on the window, or browse for several at once; duplicates are skipped
- **Conversion queue** — real file sizes, a checkbox to skip a game, and failed games retried on the next run
- **Sequential or parallel conversion** — one at a time, or 2–8 at once from the settings
- **Per-game destination** — each game can extract to its own folder; by default it goes next to its ISO
- **Live status** — the file being extracted right now, and the real `extract-xiso` error when a game fails
- **Stop anytime** — Stop kills the running `extract-xiso` and puts the game back in the queue
- **Theme and language** — System, Light or Dark; English, Português (Brasil) or Español, picked in the settings and remembered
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
src/i18n/              translations (see Translating)
public/extract-xiso/   extract-xiso binaries per OS, shipped with the app
icon.png               1024×1024 app icon (source: design/icon.svg)
```

### Translating

All UI text lives in `src/i18n/`, one file per language. English (`en.ts`) is the source.

To add a language:

1. Copy `src/i18n/en.ts` to `src/i18n/<code>.ts` (e.g. `fr.ts`, `de.ts`, `pt-PT.ts`) and type it like the others:
   ```ts
   import type { Translation } from '.'
   const fr: Translation = { 'header.addIsos': 'Ajouter des ISO', /* … */ }
   export default fr
   ```
2. Translate the values only; keep the keys. `{name}` placeholders stay as they are. A key ending in `_one` is the singular form of its base key.
3. Register it in `src/i18n/index.ts`, in `LANGUAGES` (the label is shown in the language picker, written in that language), and add its code to `detectLang()` if the system language should pick it automatically.
4. Run `npm run build`. TypeScript fails on any missing or misspelled key, so a build that passes means the translation is complete.

Then open a pull request. Fixes to existing translations are welcome too.

### Releasing an update

The app checks `https://github.com/tuliocll/YAXUI/releases/latest/download/manifest.json` on launch. CI (`.github/workflows/build.yml`) builds and publishes everything:

1. Bump `version` in `tinyjs.json` and commit.
2. Tag it with the same version and push: `git tag v1.3.0 && git push origin v1.3.0`.

CI builds Windows x64, macOS (arm64 and x86_64) and Linux (x64 and arm64), merges the per-platform manifest fragments into one `manifest.json`, and creates the GitHub release with all of them. Run the workflow by hand (Actions → Build → Run workflow) to get the builds as artifacts without releasing.

macOS builds are ad-hoc signed, not notarized, so Gatekeeper asks users to allow the app the first time.

---

## Roadmap / Known Debt

- [ ] **Real progress percentage** — `extract-xiso` prints no percentage, so the bar is indeterminate; counting files from `extract-xiso -l` first could give a real one.
- [ ] **Test the tinyjs build on Linux and macOS** — it ships the right `extract-xiso` per OS (macOS: arm64 and x64), but so far the tinyjs version has only been tested on Windows.
- [x] **Make parallel jobs optional** — toggle and job count in the settings (from 1.2.0; 2.0.0 fixed the queue and saves the choice).
- [x] **Per-job custom output paths** — set from each game's menu (from 1.2.0; 2.0.0 uses the native folder picker).
- [x] **Better error handling** — the `extract-xiso` error is shown under the game; click it for the full message and a Copy button. It picks the line that mentions an error, so an unusual wording can fall back to the last output line.
- [x] **Migrate to something lighter than Electron** — done with tinyjs instead of Tauri: about 6 MB instead of 150 MB+, with native dialogs and built-in auto-update.

---

## About the author

Built by **Tulio Calil**

- Website: [tuliocalil.com](https://tuliocalil.com/)

---

## License

MIT
