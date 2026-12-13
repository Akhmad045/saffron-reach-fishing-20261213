# Saffron Reach — Chart the Estuary, Fill the Ledger

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Akhmad045/saffron-reach-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Akhmad045/saffron-reach-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200),
played offline in a desktop browser from static files. Referral code: `4g7knchf`.

You fish a tidal estuary from a stilt pier, in woodblock-poster colours:
seigaiha water, a saffron sun, indigo hills. The paper ledger never leaves
the screen — every catch is counted, priced, and added to what the day is
worth.

## How it plays

1. **Choose** — four spots (Reed Flats, Mangrove Roots, Oyster Beds, The
   Deep Channel), three baits, five feeding phases from dawn to night, and
   weather that changes the bite. Spot, time, weather and bait decide which
   of the 12 species will come, and the ledger's "Biting now" list says who.
2. **Cast** — aim with the mouse, hold Space to charge, release into the
   bright feeding lane for a deeper cast and grander fish.
3. **Wait** — shadows circle the bobber; nibbles fake you out; the real bite
   rings and shouts. Strike inside the ring.
4. **Fight** — a reading game, not a mashing game. Reel only while the fish
   is calm; when it telegraphs and surges, give line and steer A/D against
   the run. Keep the tension gauge in the green: pinned red snaps the line,
   full slack throws the hook.
5. **Ledger** — sell the creel, buy rod/line/reel/creel upgrades that
   visibly change the cast and the fight, fill the 12-species almanac, and
   meet the daily contract before 22:00. Then sleep and fish tomorrow.

All art is procedural canvas drawing and every sound is WebAudio synthesis —
no assets, no network.

## Run it

Serve `game/` with any static server and open `index.html`, or just open
`game/index.html` in desktop Chrome.

The hand-in program is `main.ts` (Node 22, standard library only): it copies
`game/` and `screenshots/` to the output directory and writes `dossier.json`
with the vendored make.fun library.

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/species-catalog.js` — the 12 fish: habitat, fight, price
- `game/src/spots-and-times.js` — spots, day phases, weather, baits
- `game/src/fishing-simulation.js` — seeded pick, specimen size, bite plan
- `game/src/tension-fight.js` — surge/calm fight state machine
- `game/src/economy-and-shop.js` — creel, sell, upgrades, contract, days
- `game/src/scene-renderer.js` — poster estuary, pier, fisher, line
- `game/src/fish-renderer.js` — procedural fish per species pattern
- `game/src/hud-and-panels.js` — ledger, shop, almanac, catch card
- `game/src/audio-synth.js` — synthesized cast/bite/reel/catch sounds
- `game/src/screenshot-scenes.js` — deterministic staged screenshot states
- `game/src/main.js` — input, loop, wiring

MIT licensed; see `LICENSE`.
