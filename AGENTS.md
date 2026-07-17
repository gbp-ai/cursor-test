# AGENTS.md

## Cursor Cloud specific instructions

This is a browser-based 3D game built with **Three.js + Vite** (vanilla JS, ES
modules, no framework).

### Services

There is a single service: the Vite dev server.

- Run it with `npm run dev` (serves on port `5173`, bound to `0.0.0.0` via
  `server.host` in `vite.config.js`).
- Lint: `npm run lint` &middot; Build: `npm run build` &middot; Preview built
  output: `npm run preview`. See `README.md` / `package.json` for the full list.

### Non-obvious notes

- The dev server uses `setAnimationLoop`, so rendering only runs while the tab is
  focused/visible — a headless or backgrounded browser may not advance frames.
- The game canvas fills the window and reads `window.innerWidth/innerHeight` on
  load and resize; when testing in a small/headless viewport the scene still
  renders but framing differs.
- Movement/jump keys (`WASD`, arrows, `Space`) call `preventDefault()`, so the
  page will not scroll while playing — this is intentional.
