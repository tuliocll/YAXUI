<img src="icon.png" alt="YAXUI icon" width="128" />

# YAXUI: Yet Another xiso UI

A tiny (~6 MB) desktop app that extracts Xbox ISO files with [`extract-xiso`](https://github.com/XboxDev/extract-xiso), because running it by hand on a boring Sunday afternoon got old.

![Windows x64](https://img.shields.io/badge/Windows-x64-0078D4?logo=windows)
![macOS](https://img.shields.io/badge/macOS-arm64%20%7C%20x64-000000?logo=apple)
![Linux](https://img.shields.io/badge/Linux-x64%20%7C%20arm64-FCC624?logo=linux&logoColor=black)

![The YAXUI window with a queue of games, their sizes and status](screenshot.png)

## Download

**[Get the latest release](https://github.com/tuliocll/YAXUI/releases/latest)**. The app checks for new versions on launch and offers to install them.

| OS | Needs | First launch |
|---|---|---|
| Windows 10/11 x64 | WebView2 (preinstalled on 11) | |
| macOS 15+, Apple Silicon or Intel | | The app is not notarized: allow it once in System Settings → Privacy & Security |
| Linux x64/arm64, glibc 2.35+ (Ubuntu 22.04, Debian 12 and newer) | `libwebkit2gtk-4.1-0` | |

## Features

- **Drag and drop** one or many `.iso` files on the window, or browse for them. Duplicates are skipped.
- **A queue** with real file sizes and a checkbox per game. Failed games are retried on the next run.
- **One at a time or in parallel**, 2 to 8 games at once, set in the settings.
- **Per-game destination**, chosen from each game's menu. By default a game extracts next to its ISO.
- **Live status**: the file being extracted, and when a game fails, the `extract-xiso` error. Click it to read the whole message and copy it.
- **Stop** kills the running extraction and puts the game back in the queue.
- **Theme** (System, Light, Dark) and **language** (English, Português (Brasil), Español), remembered between launches.

The extraction itself is all `extract-xiso`, by the [XboxDev](https://github.com/XboxDev) team. YAXUI is the interface and the job queue around it.

## Development

Built with [tinyjs](https://tinyjs.app/) (the OS webview plus a txiki.js backend), React 19, TypeScript, Tailwind CSS v4 and Vite.

Install tinyjs:

```bash
# Windows (PowerShell)
irm https://tinyjs.app/install.ps1 | iex
# macOS / Linux
curl -fsSL https://tinyjs.app/install | sh
```

Then:

```bash
git clone https://github.com/tuliocll/YAXUI
cd YAXUI
npm install
npm start          # the app in a native window, with hot reload
npm run package    # a build for the OS you are on, in dist/
```

If `npm start` says another Vite process is running, an earlier session left it open: stop the PID it prints.

```
tinyjs.json            app config: name, version, window, auto-update
backend/main.ts        backend: runs extract-xiso, streams its output to the page
src/                   React UI
src/i18n/              translations
public/extract-xiso/   extract-xiso binaries for each OS, shipped with the app
design/icon.svg        source of icon.png
```

### Translating

All text lives in `src/i18n/`, one file per language, with `en.ts` as the source. To add a language:

1. Copy `en.ts` to `<code>.ts` (`fr.ts`, `de.ts`, `pt-PT.ts`…) and type it like the others:
   ```ts
   import type { Translation } from '.'
   const fr: Translation = { 'header.addIsos': 'Ajouter des ISO', /* … */ }
   export default fr
   ```
2. Translate the values and keep the keys. Leave `{name}` placeholders as they are. A key ending in `_one` is the singular of its base key.
3. Add it to `LANGUAGES` in `src/i18n/index.ts`, with its name written in that language. Add its code to `detectLang()` too if the system language should select it.
4. Run `npm run build`: it fails on any missing or misspelled key.

Then open a pull request. Fixes to existing translations are welcome too.

### Releasing

1. Bump `version` in `tinyjs.json` and commit.
2. Tag the same version and push it: `git tag v2.2.0 && git push origin v2.2.0`.

CI (`.github/workflows/build.yml`) builds every OS and CPU, merges their update manifests and publishes the GitHub release. To get the builds without releasing, run the workflow by hand from the Actions tab.

## Roadmap

- [ ] **Real progress percentage.** `extract-xiso` prints no percentage, so the bar is indeterminate. Counting files with `extract-xiso -l` first could give one.
- [ ] **Test on macOS and Linux.** CI builds them, but so far the app has only been tried on Windows.

## License

MIT. Made by [Tulio Calil](https://tuliocalil.com/).
