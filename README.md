# PIXEL JUMP — Neon Endless Platformer

![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-67%20passing-22c55e?logo=vitest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

> Jump higher. Dodge enemies. Beat your score. An endless neon vertical platformer that runs entirely in your browser.

---

## Problem Statement

Endless vertical platformers are a proven addictive loop: each run is short, the skill ceiling is high, and the "one more try" pull is irresistible. Most implementations are either bare-bones (no power-ups, no enemies, no difficulty curve) or locked behind app stores.

**PIXEL JUMP** delivers the full experience in a single browser tab — no install, no account, no friction. A cyberpunk neon aesthetic makes it visually distinctive, while a polished physics model, four power-up types, three enemy archetypes, and five platform varieties keep every run different.

The entire game is ~800 lines of strict TypeScript with no runtime dependencies — just the Canvas 2D API and Web Audio.

---

## Features

- **Procedural platforms** — 5 types generated on the fly: Normal, Moving, Disappearing, Spring, and Crumbling. Width and gaps tighten as height increases.
- **Physics engine** — Gravity, variable jump height, wrap-around screen edges, per-platform squish/bounce animations.
- **Four power-ups** — Jetpack (sustained flight), Shield (absorbs one hit), Rocket (instant upward burst), Spring Shoes (super jumps for 5 seconds). Each has an HUD progress bar.
- **Three enemy types** — Floater (horizontal patrol), Drifter (sinusoidal oscillation), Shooter (fires downward bullets). Enemies spawn after 50m.
- **Particle system** — Jump dust, spring bursts, death explosions, power-up sparkles, platform crumble debris.
- **Difficulty ramp** — Platform gaps widen, platforms narrow, enemies get faster every 500m. Auto-scroll speed increases over time.
- **Persistent high score** — Stored in `localStorage`, shown on the menu and game-over screen.
- **Mobile support** — Touch swipe for left/right; DeviceOrientation tilt control on supported devices.
- **Neon cyberpunk UI** — Gradient title, glowing platforms, pulsing power-up icons, star parallax background, animated game-over screen.
- **67 unit tests** — Covering utilities, platform generation, player mechanics, particles, and game state machine.

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| TypeScript 5.4 (strict) | Game logic and rendering | Strong types catch logical errors at compile time |
| Vite 5 | Build tool & dev server | Sub-second HMR, native ES modules, zero config |
| Canvas 2D API | Rendering | No dependency overhead; fine-grained control over every pixel |
| Vitest 1.6 | Test runner | Vite-native, fast, jsdom environment for browser APIs |
| nginx:alpine | Production server | Tiny Docker image, gzip, long-lived cache headers |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                      Browser                         │
│                                                      │
│  index.html ──► main.ts                             │
│                   │                                  │
│           ┌───────┴──────────┐                      │
│           ▼                  ▼                       │
│       game.ts            input.ts                   │
│    (state machine)     (kbd/touch/tilt)              │
│           │                                          │
│    ┌──────┼──────────┐                              │
│    ▼      ▼          ▼                              │
│ player  platform   enemy                            │
│    └──────┬──────────┘                              │
│           ▼                                          │
│       particles                                      │
│           │                                          │
│           ▼                                          │
│       renderer.ts  ◄── types.ts / constants.ts      │
│           │                                          │
│           ▼                                          │
│       <canvas>  (400×600)                           │
└─────────────────────────────────────────────────────┘
```

**State machine:** `menu → playing → dead → playing → ...`

Every frame:
1. `update()` — physics, collisions, spawning, camera scroll
2. `render()` — background, platforms, enemies, player, particles, HUD, overlays
3. `updateHUD()` — DOM score/height/best elements

---

## Project Structure

```
pixel-jump/
├── index.html              # Entry point, HUD DOM, CSS
├── public/
│   └── favicon.svg         # Neon pixel character icon
├── src/
│   ├── main.ts             # RAF loop, HUD updates, iOS orientation permission
│   ├── types.ts            # All TypeScript interfaces (Platform, Player, Enemy…)
│   ├── constants.ts        # Physics values, colors, durations
│   ├── utils.ts            # rand, clamp, lerp, rectOverlap, storage helpers
│   ├── input.ts            # Keyboard, touch, DeviceOrientation handlers
│   ├── game.ts             # State machine, update loop, spawning logic
│   ├── platform.ts         # Platform generation, update, collision helpers
│   ├── player.ts           # Player physics, power-up application, collisions
│   ├── enemy.ts            # Enemy generation, movement, bullet logic
│   ├── powerup.ts          # Power-up spawning, bobbing animation
│   ├── particles.ts        # Particle spawning and update functions
│   └── renderer.ts         # All Canvas 2D draw calls
├── tests/
│   ├── utils.test.ts       # 20 tests for math/storage utilities
│   ├── platform.test.ts    # 16 tests for platform generation and update
│   ├── player.test.ts      # 8 tests for player init and power-up application
│   ├── particles.test.ts   # 9 tests for particle spawning and lifecycle
│   └── game.test.ts        # 14 tests for game state machine
├── Dockerfile              # Multi-stage: node build → nginx serve
├── docker-compose.yml      # Production: port 8080
├── docker-compose.dev.yml  # Dev: port 5173, hot reload
├── nginx.conf              # Gzip, caching, SPA fallback
├── vite.config.ts          # Vitest jsdom config
├── tsconfig.json           # Strict TypeScript
├── .eslintrc.js            # TypeScript ESLint rules
└── .prettierrc             # Code formatting
```

---

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-06-18-pixel-jump.git
cd project-2026-06-18-pixel-jump
cp .env.example .env
docker-compose up -d
# Open http://localhost:8080
```

---

## Local Dev Setup

**Prerequisites:** Node.js 18+, npm 9+

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (hot reload)
npm run dev
# Open http://localhost:5173

# 3. Run tests
npm test

# 4. Production build
npm run build
npm run preview   # Preview at http://localhost:4173
```

---

## Environment Variables

No environment variables are required. All game state is stored in `localStorage`.

| Variable | Required | Default | Description |
|---|---|---|---|
| *(none)* | — | — | This project needs no env configuration |

---

## API Documentation

This is a pure client-side game with no API. All persistence uses `localStorage`.

| Key | Type | Description |
|---|---|---|
| `pixelJumpHighScore` | `string` (integer) | Best score ever achieved, persisted across sessions |

---

## Game Mechanics Reference

### Platform Types

| Type | Color | Behavior |
|---|---|---|
| Normal | Cyan | Static, always solid |
| Moving | Green | Bounces left/right; speed increases with difficulty |
| Disappearing | Orange | Fades out 1s after first touch |
| Spring | Yellow | Launches player 1.6× higher; animates on bounce |
| Crumbling | Pink | Starts crumbling 0.5s after touch, then disappears |

### Power-Ups

| Type | Duration | Effect |
|---|---|---|
| Jetpack | 3s | Continuous upward thrust; fuel HUD bar |
| Shield | 6s | Absorbs one bullet/enemy hit; glowing aura |
| Rocket | 2s | Instant max-speed upward burst; kills enemies on contact |
| Spring Shoes | 5s | Every platform acts like a spring platform |

### Enemies

| Type | Spawn height | Behavior |
|---|---|---|
| Floater | 50m | Horizontal patrol at fixed Y |
| Drifter | 80m | Sinusoidal vertical oscillation + horizontal |
| Shooter | 120m | Stationary X, fires downward bullets periodically |

### Scoring

- **+10 points** per meter of height gained
- **+500 points** per enemy destroyed via Rocket
- Difficulty increases every 500m (narrower platforms, wider gaps, faster enemies, faster auto-scroll)

---

## Design System

### Colors

| Name | Hex | Usage |
|---|---|---|
| Neon Cyan | `#00f5ff` | Player, normal platforms, HUD score |
| Neon Purple | `#b400ff` | Title gradient, enemy glow, particles |
| Neon Pink | `#ff006e` | Death/crumbling, shooter enemies, bullets |
| Neon Green | `#00ff88` | Moving platforms |
| Neon Orange | `#ff8c00` | Disappearing platforms, jetpack flames |
| Neon Yellow | `#ffee00` | Spring platforms, spring shoes indicator |

### Design Trends Implemented

1. **Glassmorphism** — Platform bodies use `rgba(color, 0.15)` fill with a bright top-edge highlight line, creating the frosted glass panel look without CSS blur (Canvas 2D doesn't support `backdrop-filter`).

2. **Motion UI** — Power-up icons bob sinusoidally. Spring platform stretches on bounce. Player squish/stretch on landing. Death particles explode outward with gravity.

3. **Micro-interactions** — Platform crumble spawns debris particles. Shield absorbing a hit flashes the player. Score digits update live every frame.

4. **Gradient accents** — The page title uses a 3-stop `linear-gradient` mask (`#00f5ff → #b400ff → #ff006e`). Jetpack flames use a `createLinearGradient` from yellow to transparent.

5. **Neubrutalism elements** — Bright top-edge platform lines, high-contrast enemy outlines with filled interiors at low opacity, bold monospaced font throughout.

6. **Skeleton/loading** — Not applicable (instant Canvas render), but the HUD updates DOM elements each frame for real-time feedback.

7. **Dark mode** — Game is always dark-mode-first (`#050510` background) with radial purple/cyan ambient gradients.

---

## Performance

- **60 FPS** locked via `requestAnimationFrame`; `dt` capped at 3× to prevent spiral of death on tab focus loss
- **Object pooling** — Particles array filtered in-place each frame; off-screen platforms/enemies/power-ups pruned every tick
- **Canvas state batching** — `shadowBlur` set once per entity group, reset immediately after
- **Parallax stars** — 80 stars with 3 speed layers; Y position derived from `cameraY * speed` modulo canvas height (no star objects updated individually beyond a read)
- **Zero external runtime dependencies** — 6.89 kB gzipped JS total

---

## Security

- No backend, no user data, no network requests at runtime
- High score stored in `localStorage` only (no PII)
- Content-Security-Policy not strictly needed (static HTML/JS only)
- nginx headers: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`
- Docker image uses `nginx:alpine` (minimal attack surface)

---

## Deployment

### Docker (any VPS)

```bash
docker-compose up -d
# Serves on port 8080
```

### Fly.io

```bash
fly launch --name pixel-jump
fly deploy
```

### Railway

Connect your GitHub repo → Railway auto-detects the Dockerfile → Deploy.

### Netlify / Vercel (static)

```bash
npm run build
# Deploy the dist/ folder
```

### DigitalOcean App Platform

1. Create a new App from GitHub
2. Select "Static Site"
3. Build command: `npm run build`
4. Output directory: `dist`

---

## Known Limitations

- No sound effects (Web Audio API planned but not yet implemented)
- No online leaderboard (localStorage only)
- Mobile tilt control requires `DeviceOrientationEvent` permission (iOS 13+ Safari requires user gesture)
- Canvas `emoji` rendering quality varies between browsers/OS (power-up icons use emoji glyphs)
- No pause during game-over animation (by design — prevents cheese restarts)

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/sound-effects`
3. Write tests for new logic in `tests/`
4. Ensure `npm test` passes (all tests green)
5. Ensure `npm run build` succeeds
6. Open a PR with a clear description

**Coding standards:**
- Strict TypeScript — no `any`, no `// @ts-ignore`
- All functions typed with explicit return types when non-trivial
- No magic numbers — add constants to `src/constants.ts`
- Game logic in `src/game.ts`; rendering only in `src/renderer.ts`

---

## License

MIT © 2026 Daily Project Builder
