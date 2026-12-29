# STARFALL

A neon retro-arcade 2D space shooter built with Phaser 3 and WebGL. Pilot a lone fighter through endless waves of basic, fast, and heavy enemies, chase a high score, and survive as long as possible.

STARFALL is a complete, self-contained browser game: menu, help, gameplay, pause, restart, game over, persistent high score, sound toggle, procedural visuals, and generated sound effects. There is no build step and no runtime dependency; Phaser is vendored and all audio is generated.

## Play

Requires a modern browser with WebGL. Node.js 18+ is only needed to run the included static server (or to regenerate assets).

```bash
npm start
```

Open <http://localhost:3000>.

If the port is busy, use another one:

```bash
PORT=4000 npm start
```

On Windows PowerShell:

```powershell
$env:PORT=4000; npm start
```

`npm install` is only required if you want to refresh the vendored Phaser build or regenerate the WAV files. The game itself runs with the committed `vendor/phaser.esm.min.js` and `assets/audio/*.wav`.

The game must be served over HTTP rather than opened as `file://`, because it uses ES modules. Any static file server works, for example `npx serve .` or `python -m http.server 3000`; the included `server.mjs` has no dependencies.

## Controls

| Context | Action |
| --- | --- |
| Menu | `Enter` / `Space` start, `H` help, `M` mute, click a button |
| Gameplay | `WASD` or arrow keys move, hold `Space` to fire, `P` or `Esc` pause |
| Pause | Use the RESUME, RESTART, or MAIN MENU buttons, or `P` / `Esc` to resume |
| Game over | `Enter` / `Space` play again, `Esc` main menu, or use the buttons |

The SOUND button in the top-right corner toggles audio on the menu and game-over screens. The preference is saved in `localStorage` and defaults to enabled.

## How to play

- You start with 3 lives. Being hit costs one life and grants 2 seconds of blink invulnerability.
- Fire with `Space`; bullets have a 0.15-second cooldown. Basic enemies are worth 100 points, fast enemies 150, and heavy enemies 300.
- Waves last 20 seconds. Between waves the enemy speed multiplier grows by 7% per wave (capped at 1.9x) and enemies spawn more often, down to a minimum interval of 0.45 seconds.
- Heavy ships have 5 base HP and a health bar. They appear from wave 3 with a chance; fast ships appear more often in later waves.
- Enemy durability increases as waves progress: every type gains +1 HP every two waves, so later waves require more concentrated fire.
- Destroying enemies raises your score and best score. The best score is saved in your browser under `starfall.highScore` and displayed with six digits (for example `001234`).
- When all lives are lost, the game over screen shows the final score, wave reached, enemies destroyed, and accuracy (hits divided by shots fired). A new high score is saved automatically, and the screen offers Play Again or Main Menu.

### Enemy types

| Enemy | HP (base) | Score | Base speed | Behavior |
| --- | --- | --- | --- | --- |
| Basic | 1 | 100 | 112 | Standard shooter; fires roughly every 3 seconds |
| Fast | 1 | 150 | 238 | Faster and more erratic; fires roughly every 2.5 seconds |
| Heavy | 5 | 300 | 68 | Slow tank with a health bar; fires roughly every 2.1 seconds |

Enemy HP scales with wave: every type gains +1 HP every two waves (`floor(wave / 2)`), so wave 1 uses base HP, wave 2 adds 1, wave 4 adds 2, and so on. Enemies with more than 1 HP show a health bar. Enemy fire rates and speeds are randomized slightly per ship, and the global speed multiplier increases with each wave.

## Features

- Menu, help overlay, gameplay, pause, restart, game over, and high-score flows.
- Procedural starfield, meteors, particle bursts, screen shake/flash, floating score popups, neon panels, and HUD.
- Runtime-generated textures for the player, enemies, bullets, engine flame, sparks, and background; the only runtime image asset is the favicon.
- Wave-scaled enemy durability, with health bars for multi-hit enemies.
- Six generated WAV sound effects: shoot, enemy shoot, explosion, player hit, game over, and UI blip.
- Sound toggle with persistence, persistent high score, and per-browser storage.
- WebGL rendering with responsive `FIT` scaling and letterboxing; the design resolution is 1280x720.
- Arcade physics, object pooling for bullets/enemies, and cleanup on scene transitions.
- Zero runtime dependencies; ES modules and a dependency-free static server.

## Tech and project structure

Phaser 3.90 (vendored ESM build), Phaser Arcade Physics, WebGL, ES modules, and a plain Node HTTP server. There is no bundler or framework beyond Phaser.

```
.
├── index.html
├── style.css
├── package.json
├── package-lock.json
├── server.mjs
├── README.md
├── .gitignore
├── assets/
│   ├── audio/
│   │   ├── shoot.wav
│   │   ├── enemy-shoot.wav
│   │   ├── explosion.wav
│   │   ├── player-hit.wav
│   │   ├── game-over.wav
│   │   └── ui-blip.wav
│   └── images/
│       └── favicon.svg
├── docs/
│   └── screenshots/
│       ├── 01-menu.png
│       ├── 02-help.png
│       ├── 03-gameplay.png
│       ├── 04-pause.png
│       └── 05-gameover.png
├── scripts/
│   ├── generate-audio.mjs
│   └── vendor-phaser.mjs
├── src/
│   ├── main.js
│   ├── config.js
│   ├── phaser.js
│   ├── scenes/
│   │   ├── MenuScene.js
│   │   ├── GameScene.js
│   │   └── GameOverScene.js
│   ├── entities/
│   │   ├── Player.js
│   │   ├── Enemy.js
│   │   └── Projectile.js
│   └── utils/
│       ├── AudioManager.js
│       ├── Effects.js
│       ├── Storage.js
│       ├── Starfield.js
│       ├── Textures.js
│       └── UI.js
├── vendor/
│   └── phaser.esm.min.js
└── node_modules/          # installed by npm; git-ignored
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run dev` | Serve the game at `http://localhost:3000` (override with `PORT`) |
| `npm install` | Install Phaser as a dev dependency for asset regeneration |
| `npm run audio` | Regenerate the six WAV files in `assets/audio` |
| `npm run vendor:phaser` | Re-copy the Phaser ESM build into `vendor/` |

## Validation

The served build was verified with headless Chromium and WebGL (SwiftShader):

- WebGL renderer active; menu and help open/close with no page or console errors.
- Movement and continuous firing; pause/resume; restart from pause; game over; Play Again; Main Menu from pause and game over.
- Basic and heavy enemy combat: scoring, kills, hits, heavy health/removal, enemy-bullet damage and invulnerability, and wave 2 speed progression.
- Wave-scaled enemy HP (waves 1/2/4: basic and fast 1/2/3, heavy 5/6/7) and correct health-bar positioning/reset when enemies are reused.
- High-score persistence across scene transitions and page reloads, including a stored score of `005000`.
- Responsive resize from 1280x720 to 900x600 produced a 900x506.25 canvas with the correct 16:9 aspect and restored correctly on reset.
- UI bounds checks for menu/help buttons, HUD text, the pause panel, and game-over panels/buttons (no overflow or overlapping action buttons).
- Audio assets ready; no failed runtime requests in the final checks.

Headless Chromium can run slowly under software rendering, so gameplay timings in automated runs are not representative of a hardware browser. The final automated runs used deterministic spawn settings for combat assertions.

## Troubleshooting

- **Blank/black screen:** make sure the page is served over `http://`, not opened as a `file://` URL, and that hardware acceleration/WebGL is enabled in the browser. Hard-refresh and check the browser console.
- **No sound:** click or press a key once to satisfy browser audio policies, confirm the SOUND label is ON, and check the system/browser volume. If storage is blocked, the game falls back to default settings.
- **Port already in use:** set `PORT` to another free port, as shown above.
- **Stale assets:** hard-refresh; the server sends `Cache-Control: no-cache`.

## Screenshots

![Menu](docs/screenshots/01-menu.png)

![Help](docs/screenshots/02-help.png)

![Gameplay](docs/screenshots/03-gameplay.png)

![Pause](docs/screenshots/04-pause.png)

![Game over](docs/screenshots/05-gameover.png)

## License

MIT