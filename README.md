# cursor-test

A browser-based 3D game starter built with [Three.js](https://threejs.org/) and [Vite](https://vitejs.dev/).

The included demo drops you into a lit 3D arena where you steer a player cube
around with the keyboard and collect spinning gold cubes to increase your score.
It exists to prove the toolchain end-to-end and to serve as a clean foundation
for a real game.

## Requirements

- Node.js 20+ (developed against Node 22)
- npm 10+

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server at http://localhost:5173
```

Then open http://localhost:5173 in a browser.

### Controls

- **WASD** or **Arrow keys** — move
- **Space** — jump
- Walk into a gold cube to collect it (score goes up, cube respawns)

## Scripts

| Command           | Description                                  |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Start the dev server with hot module reload  |
| `npm run build`   | Type-free production build into `dist/`       |
| `npm run preview` | Serve the production build locally            |
| `npm run lint`    | Lint the source with ESLint                   |

## Project structure

```
.
├── index.html            # HTML shell + HUD overlay
├── vite.config.js        # Vite dev/build config
├── eslint.config.js      # ESLint flat config
└── src/
    ├── main.js           # Entry point: boots the Game
    ├── style.css         # Global + HUD styles
    ├── Game.js           # Orchestrates renderer, scene, camera, loop
    ├── core/
    │   └── Input.js      # Keyboard input abstraction
    ├── entities/
    │   ├── World.js      # Lights, ground, grid, bounds
    │   ├── Player.js     # Controllable character (move + jump)
    │   └── Collectible.js# Spinning pickup
    └── ui/
        └── HUD.js        # DOM score overlay wrapper
```

## Deployment

Every push to the default branch (`main`, or `master`) triggers the
[`Deploy to GitHub Pages`](.github/workflows/deploy.yml) GitHub Actions workflow,
which builds the site and publishes `dist/` to GitHub Pages.

**Live URL:** https://gbp-ai.github.io/cursor-test/

Notes:

- The production build sets Vite's `base` to `/cursor-test/` (the repo name),
  because project pages are served from `https://<owner>.github.io/<repo>/`.
  Local `npm run dev` still runs at the root; `npm run preview` mirrors the
  production sub-path.
- The workflow uses the built-in `GITHUB_TOKEN` — no secrets or third-party
  accounts required. It attempts to enable Pages automatically on first run.
- One-time setup (only if the first deploy fails to enable Pages): in the repo,
  go to **Settings → Pages → Build and deployment → Source** and select
  **GitHub Actions**.

## Where to go next

- Add more entity types under `src/entities/`.
- Introduce a fixed-timestep physics/update system in `Game.js`.
- Load models/textures via Three.js loaders (put assets in `public/`).
