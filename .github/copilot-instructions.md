# Copilot review instructions

This repository is a Wallpaper Mypage plugin. The plugin runs in a Web Worker inside a
Wallpaper Engine CEF page and can read clipboard/storage/network only through the `ctx`
host API declared in `plugin.manifest.json`.

When reviewing a pull request, treat the following as **blocking**:

- `eval`, `new Function`, string timers, obfuscated payloads, `atob` + `eval`.
- Direct `fetch`/`XMLHttpRequest`/`WebSocket`/`sendBeacon`; all network must go through
  `ctx.fetchJson` / `ctx.fetchText` and be listed in `manifest.cors`.
- Direct DOM access (`document`, `window`, `innerHTML`), `localStorage`, `sessionStorage`,
  `indexedDB`, cookies, or any attempt to escape the Worker.
- `child_process`, Node built-ins, `process`, `Deno`, `Bun`, `WebAssembly`, remote imports.
- Reading credentials, tokens, cookies, clipboard, or files not explicitly declared.
- Any permission added to `plugin.manifest.json` that is not justified by a visible
  feature, especially `cors: ["*"]`, `apis: ["*"]`, `companion: ["*"]`, `weapi: ["*"]`,
  `http`, `clipboard`, `open-url`, `launch`, `convert`, `media-file`.
- Sending data to a host that is not listed in `manifest.cors`, even if it looks like
  analytics or telemetry.
- Hiding behavior behind minified code, long Base64 strings, or generated variable names.

Also check:

- `plugin.id`, `plugin.name`, `plugin.version` stay in sync with `plugin.manifest.json`.
- The plugin is a self-contained ES module; no runtime dependencies.
- `run(ctx)` returns a supported view (`kv`, `chart`, `table`, `list`, `text`, `audio`,
  `html`, `raw`, `upload`) and handles network errors.
- `settingsHtml` contains no scripts, iframes, inline event handlers, or `javascript:` URLs.

Do not approve a PR just because CI passes. CI is deterministic but not a sandbox.
