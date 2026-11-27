[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/gunawanp-ux/turkey-run-game-20261127/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/gunawanp-ux/turkey-run-game-20261127/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Run — The Great Thanksgiving Escape

A turkey escape game for make.fun `turkey-run-game-01`. You are Giblet, a turkey
on Thanksgiving morning. Farmer Bram is sharpening the carving knife and the
oven is already warm. Run 1,000 metres from the farmyard, through the barn and
cornfield, across the kitchen, and burst out the back door into the woods.

## How to play

- **Space / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — duck and slide under the swinging carving knife
- **P / Esc** — pause · **R** — restart · **M** — mute

Dodge hay bales, fences, mud puddles, the oven and falling and swinging carving
knives. Every stumble costs a life and lets Farmer Bram close in — lose all
three lives, or let him catch up, and you are caught. Grab corn (+10), pumpkin
pie (+25) and golden feathers (+50, and they push the farmer back). Reach
1,000 m to escape.

## What it is

- A complete game: title screen, a run with a HUD (score, distance, lives,
  stage, farmer proximity), and caught / escaped end screens with restart.
- Original art, names, sound and music: every sprite is drawn in code on a
  canvas, every sound and the folk loop are synthesised live with WebAudio.
  No files are loaded from the network and no library is vendored.
- Three stages that grow harder: the farmyard, the barn and cornfield, then
  the kitchen, with faster scrolling and tighter spawns as the run goes on.

## Play it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or open `game/index.html` from any static server. The game needs no network.

## Screenshots

`?shot=start|play|caught|escaped` (with `&seed=N`) stages a scene for a
screenshot; the game sets `window.__shotReady` once it has painted.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.

## License

MIT — see `LICENSE`.
