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
- The game canvas fills the window and reads `window.innerWidth/innerHeight` on
  load and resize; when testing in a small/headless viewport the scene still
  renders but framing differs.
- Movement/jump keys (`WASD`, arrows, `Space`) call `preventDefault()`, so the
  page will not scroll while playing — this is intentional.
