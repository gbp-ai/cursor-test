# cursor-test

A browser-based 3D game starter built with [Three.js](https://threejs.org/) and [Vite](https://vitejs.dev/).

You spawn onto a procedurally generated, Perlin-noise terrain and control a box
character with **World-of-Warcraft-style third-person controls**. It's a clean
foundation for a real game.

## Requirements

- Node.js 20+ (developed against Node 22)
- npm 10+

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server at http://localhost:5173
```

Then open http://localhost:5173 in a browser.

### Controls (WoW-style)

| Input                     | Action                                             |
| ------------------------- | -------------------------------------------------- |
| **Right mouse + drag**    | Steer the character (camera follows behind)        |
| **Left mouse + drag**     | Orbit the camera only (character keeps its facing) |
| **Both mouse buttons**    | Auto-run forward                                    |
| **Mouse wheel**           | Zoom in / out                                       |
| **W / S**                 | Move forward / back                                 |
| **A / D** or **←/→**      | Turn                                                |
| **Q / E**                 | Strafe left / right                                 |
| **Space**                 | Jump                                                |

The character follows the terrain height as it moves.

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
    ├── main.js                  # Entry point: boots the Game
    ├── style.css                # Global + HUD styles
    ├── Game.js                  # Orchestrates renderer, scene, camera, loop
    ├── core/
    │   ├── Input.js             # Keyboard + mouse (buttons/drag/wheel) input
    │   └── ThirdPersonController.js # WoW-style camera + movement + jump
    ├── entities/
    │   ├── World.js             # Lights, fog, sky
    │   ├── Terrain.js           # Perlin-noise heightmap + getHeightAt()
    │   └── Player.js            # Controllable box character
    └── ui/
        └── HUD.js               # DOM position overlay wrapper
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

- Swap the box for a real character model (glTF via Three.js loaders).
- Add terrain textures / triplanar shading and collision objects.
- Introduce a fixed-timestep physics/update system in `Game.js`.
