# Double Take — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Vins1206/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Vins1206/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two near-identical pictures sit side by side. A handful of sneaky changes hide
between them — a repainted buoy, a vanished cat, a planet that lost its ring.
Ring every difference before the clock runs out.

![Harbor at Dusk, three differences found and five still to find](screenshots/1-harbor.jpg)

## The scenes

Six original, procedurally painted canvas scenes, each with 8–9 data-driven
differences (things vanish, change colour, move, or appear):

1. **Harbor at Dusk** — sails, gulls and one very smug lighthouse
2. **The Cozy Kitchen** — tea is on; the cat is judging you
3. **Garden Picnic** — blanket down, sandwiches out, kite up
4. **Night Market** — lanterns, dumplings and string lights
5. **Orbital Station** — zero gravity, full attention required
6. **Snow Village** — aurora overhead, cocoa somewhere nearby

![Level select with live scene thumbnails and stars](screenshots/2-levels.jpg)

## How to play

- **Click** a difference in either picture — it gets ringed on both, with a
  check badge, particles and a chime that climbs with your streak.
- The big counter up top always shows how many differences are **still to
  find**, with found pips beside it.
- Wrong clicks shake the panels, flash a red X and cost **5 seconds**.
- **Hint [H]** pulses a golden ring around a hiding difference (3 per level,
  8-second cooldown, −75 points).
- Keyboard: **arrow keys** move the crosshair, **Enter** marks, **P** pauses,
  **R** restarts, **M** mutes, **Esc** returns to the level list, **1–6** picks
  a scene from the menu.
- Finish fast and accurately for up to **3 stars** per scene; stars persist
  between visits. Sound is generated live with WebAudio — no audio files.

![Orbital Station with a hint ring pulsing around the robot](screenshots/3-station-hint.jpg)

## Run it

Static files, no build step, no network. Serve the folder and open the game:

```sh
node serve.ts            # or any static server
# then open http://localhost:8080
```

`main.ts` (Node 22) is the competition hand-in: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — page shell
- `game/src/main.js` — HUD, markers, input, overlays, level select
- `game/src/scenes.js` — the six procedural vector scene painters
- `game/src/levels.js` — level catalogue and difference data
- `game/src/logic.js` — pure rules (detection, scoring, hints, stars), Node-testable
- `game/src/audio.js` — self-generated WebAudio effects
- `screenshots/` — real renders of the game
- `vendor/makefun-game.ts` — kit library, unchanged

Built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
MIT licensed.
