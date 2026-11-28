# Turkey Run — Escape Thanksgiving Dinner

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?r=jfeejy4f)
[![rank](https://make.fun/badge/turkey-run-game-01/akhaananda27-tech/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01?r=jfeejy4f)
[![reward](https://make.fun/badge/turkey-run-game-01/akhaananda27-tech/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?r=jfeejy4f)

A turkey escapes becoming Thanksgiving dinner in this make.fun bounty game:
the farmer is chasing you, the oven is already hot, and the carving knife is out.
Run 1000 m from the farmyard, through the barn, into the kitchen — and out the
other side, free.

## How to play

- **Jump:** `Space`, `↑`, `W`, or click / tap (jump again mid-air for a double-jump)
- **Duck:** `↓` or `S` — slide under the washing line
- **Pause:** `P` · **Sound:** `M`

Jump the ovens, fences and hay bales, dodge the falling carving knives, grab the
corn (each cob buys you a little distance from the farmer), and mind the gap:
if the farmer closes in, you are caught. Three lives. Reach 1000 m to escape.

## Play it

Serve `game/` with any static server and open `index.html` in a desktop browser —
no build step, no network requests, all art and sound drawn and synthesized in code:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or open `game/index.html` directly from a static file server of your choice.

## Screenshots

The four screenshots in `screenshots/` are real renders of this game's own code,
taken in a desktop browser via the deterministic modes in `shots.json`
(`?shot=start|play|kitchen|end`): title screen, a farmyard run, a kitchen run,
and the escaped end screen.

## Entry

Built for the [turkey-run-game-01 bounty on make.fun](https://make.fun/bounty/turkey-run-game-01?r=jfeejy4f)
($250, top 20 paid). `main.ts` hands the game in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the vendored
make.fun library.

## License

MIT — see [LICENSE](LICENSE). `SPDX-License-Identifier: MIT`.
