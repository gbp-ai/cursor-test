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

### Deployment

- CI auto-deploys to **GitHub Pages** on push to `main`/`master` via
  `.github/workflows/deploy.yml` (uses the built-in `GITHUB_TOKEN`, no secrets).
  Live URL: https://gbp-ai.github.io/cursor-test/
- Because this is a *project* page (served under `/<repo>/`), the production
  build sets Vite `base` to `/cursor-test/`. If the repo is ever renamed, update
  `REPO_BASE` in `vite.config.js` or the deployed assets will 404.
- `vite preview` also uses the `/cursor-test/` base (via Vite's `isPreview`), so
  preview at `http://localhost:4173/cursor-test/`, not the root. `npm run dev`
  stays at the root.

### Non-obvious notes

- The dev server uses `setAnimationLoop`, so rendering only runs while the tab is
  focused/visible — a headless or backgrounded browser may not advance frames.
- Screen-recording the WebGL canvas in this VM is unreliable (the recorder tends
  to capture a stale/frozen frame even though the live scene animates). Prefer
  computer-use screenshots (which capture live frames) and/or console-driven
  numeric checks via `window.__game` for evidence of movement.
- `window.__game` (the `Game` instance) is exposed in dev only. It's handy for
  scripted verification, e.g. set `__game.input.leftDown/rightDown` or add
  `'Space'` to `__game.input.keys` and read back `__game.controller`/
  `__game.player.position`.
- Movement keys (`WASD`, `QE`, arrows, `Space`) call `preventDefault()`, and
  right-click `contextmenu` is suppressed on the canvas so right-drag can steer —
  both are intentional.
- Character/camera control lives in `core/ThirdPersonController.js`; terrain
  height is analytic via `entities/Terrain.js#getHeightAt` (no raycasting).
