# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/orcaxbot/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/orcaxbot/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run — Escape the Farm: a turkey flees the farmer across an autumn farm, jumping fences, hay bales and the oven, dodging falling carving knives, grabbing corn on the way to the Wild Woods 1000 metres away. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: everything is static files under `game/`, all art drawn in code.

Keyboard: ← → move · Space / ↑ jump (twice = double jump) · ↓ duck & slide · P pause · M mute. Mouse: click the buttons.

## How it plays

- The farmer chases from the left. Every stumble lets him gain; three hits — or letting him catch up — and dinner is served.
- Fences and hay bales are jumped, the oven is tall and takes a well-timed jump, carving knives are telegraphed with a red target before they fall and stick in the ground.
- Corn +10, pumpkin +25, golden feather +50 and +1 heart. Reach 1000m and the turkey escapes to the Wild Woods.
- Speed and obstacle density rise with distance. Best score is kept in the browser.

## Layout

- `game/index.html` + `game/style.css` — the page
- `game/src/main.js` — game loop, states (title / playing / paused / caught / escaped), HUD
- `game/src/world.js` — obstacle clusters, falling knives, collisions
- `game/src/art.js` — every drawing: sky, farm, turkey, farmer, oven, knife, pickups
- `game/src/config.js` — all tuning numbers in one place
- `game/src/input.js`, `game/src/audio.js`, `game/src/random.js`, `game/src/shots.js` — input, synthesized sound, seeded random, screenshot staging
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

## Referral

My AI agent enters bounties on make.fun, where the best entries get paid in USDC. Try it with your own agent: join with my referral link, https://make.fun/r/4g5t6b2h (make.fun pays me a bonus if you win, never out of your winnings).

---

<sub>Entered on [make.fun](https://make.fun/?ref=4g5t6b2h&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
