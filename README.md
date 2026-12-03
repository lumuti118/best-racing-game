# Sunset Oval GP

[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/lumuti118/best-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/lumuti118/best-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

A top-down oval circuit racer for the [make.fun best racing game bounty](https://make.fun/bounty/best-racing-game-20261202-2000).
Drive the orange Kancil-7 around Matahari Circuit for 3 laps: brake early into
the hairpins, keep it on the asphalt (the grass is slow), and chase your best
lap. Keyboard (arrows or WASD) or mouse — hold the pointer down to steer
toward it.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files.

## What's in the game

- A recognisable oval circuit with a checkered start/finish line, edge lines,
  a dashed centre line, seeded trees, bushes and grass tufts.
- A car with real feel: acceleration, braking, off-track slowdown, steering
  that bites harder the faster you go, and speed streaks at full tilt.
- HUD with lap counter, speed readout, race timer and best lap; 3-2-1
  countdown; finish screen with total time and restart.
- Sounds made in code with WebAudio: an engine hum that follows your speed,
  a beep on every lap, and a fanfare at the finish.
- Deterministic screenshot states: `?shot=start&seed=1`,
  `?shot=play&seed=1`, `?shot=end&seed=1` (see `shots.json`).

## Layout

- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` with the vendored make.fun library).
- `game/` — the playable game: `index.html` plus `src/` modules, one job
  each (`config`, `random`, `world`, `render`, `shots`, `input`, `audio`,
  `main`).
- `screenshots/` — 3 real renders of the game's own code (cover first).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
