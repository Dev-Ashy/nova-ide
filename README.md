# Nova IDE

An AI-powered desktop code editor (work in progress): an Electron shell around a React/TypeScript workspace with a Monaco editor, integrated terminal, Git panel, debugger panel, an extension marketplace/SDK, themes, and an AI chat panel with local (Ollama) and cloud (OpenRouter) providers plus a small RAG engine. An experimental Tauri/Rust backend lives in `src-tauri/`.

## Status — please read first

This repository is a **source snapshot** of the project as found on disk. The root build configuration (`package.json`, `tsconfig.json`, Vite config, `index.html`) was **not present** in that snapshot, although a fully installed `node_modules` from a previous setup was. Therefore:

- `package.json` in this repo was **reconstructed** from the external imports used in `src/` (and Electron-side code), with version ranges taken from the installed `node_modules` of the original snapshot. Treat its scripts as a starting point to verify, not as the original author's files.
- Path aliases used throughout the source (`@ai/…`, `@app/…`, `@editor/…`, `@ui/…`, `@shared/…`, …) must be configured in `tsconfig.json` and in the bundler (all pointing at `src/<name>`).
- The app does **not** run as-is. Recreating `tsconfig.json`, a Vite config (React plugin + aliases + Electron entry), an `index.html` entry, and the Electron build/packaging configuration is the first task listed under [Next steps](#next-steps).

## Features by subsystem

| Area | Where | What it contains |
| --- | --- | --- |
| Editor | `src/editor/` | Monaco editor component, editor area layout, editor store |
| Terminal | `src/terminal/` | xterm.js terminal panel with fit/search/WebGL addons, terminal themes |
| AI chat | `src/ai/` | Chat panel UI, agent engine, RAG engine, provider abstraction with Ollama and OpenRouter implementations, provider factory, chat store |
| Git | `src/git/` | Git panel and store |
| Debugger | `src/debugger/` | Debug panel and store |
| Extensions | `src/extensions/` | Extension marketplace UI, extension SDK (`extensionAPI`, `extensionLoader`) |
| Settings | `src/settings/` | Settings modal and store |
| UI shell | `src/ui/` | Title bar, file explorer, command palette, search panel, status bar, output panel, notifications, sidebar/workspace layouts, built-in themes + theme store |
| Electron shell | `src/electron/` | Main process, preload bridge, IPC handlers, application menu, local database helper |
| Tauri backend (experimental) | `src-tauri/` | Rust entry point (`src/main.rs`), `Cargo.toml`, `tauri.conf.json` |
| Shared | `src/shared/` | Shared TypeScript types and the Electron API type declarations |

State management is Zustand (with the immer middleware) in per-subsystem stores. Icons are from `lucide-react`; layout splitting uses `react-resizable-panels`; panel animations use `framer-motion`.

## Tech stack

- Electron 32 (desktop shell, `electron-updater` for auto-update wiring)
- React 18, TypeScript 5.9, Vite 5 (intended bundler)
- Monaco Editor via `@monaco-editor/react`
- xterm.js 5.5 (`@xterm/xterm` + fit/search/WebGL addons)
- Zustand 4, framer-motion, lucide-react
- Tailwind CSS 3 (configured in the original install; config files are part of the missing root configuration)
- Tauri/Rust shell (experimental, `src-tauri/`)

## Getting it running (provisional)

Because the root configuration is missing (see Status above), this sequence is the intended path once the configuration is recreated:

```bash
npm install
npm run dev        # Vite + Electron in development (to be wired up)
```

No API keys are committed in this snapshot: the Ollama provider talks to a local Ollama server, and the OpenRouter provider expects a key supplied through the app's settings at runtime.

## Project structure

```
nova-ide/
├── src/
│   ├── ai/           # chat panel, agent + RAG engines, Ollama/OpenRouter providers, store
│   ├── app/          # App root component + app store
│   ├── backend/      # backend service stubs
│   ├── database/     # schema definitions
│   ├── debugger/     # debug panel + store
│   ├── editor/       # Monaco editor + editor area + store
│   ├── electron/     # main, preload, IPC handlers, menu, database
│   ├── extensions/   # marketplace UI + extension SDK/loader
│   ├── git/          # Git panel + store
│   ├── main.tsx      # renderer entry
│   ├── settings/     # settings modal + store
│   ├── shared/       # shared types, electron.d.ts
│   ├── terminal/     # xterm panel, themes, store
│   └── ui/           # shell components, layouts, themes
├── src-tauri/        # experimental Tauri/Rust backend
└── package.json      # reconstructed — see Status
```

## Next steps

1. Recreate `tsconfig.json` with the `@ai`, `@app`, `@backend`, `@database`, `@debugger`, `@editor`, `@extensions`, `@git`, `@settings`, `@shared`, `@terminal`, `@ui` path aliases.
2. Recreate the Vite config (React plugin, aliases, Electron plugin/entry) and `index.html`.
3. Verify `package.json` scripts against the intended Electron dev/build workflow, then wire `electron-builder` packaging.
4. Decide on the primary shell: Electron (`src/electron/`) and Tauri (`src-tauri/`) are both present; pick one and remove or archive the other.
