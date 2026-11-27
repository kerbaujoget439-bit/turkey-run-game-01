# Turkey Run — Thanksgiving Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/kerbaujoget439-bit/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/kerbaujoget439-bit/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An original turkey escape game built for the [make.fun](https://make.fun/bounty/turkey-run-game-01) bounty **turkey-run-game-01**.

Thanksgiving dinner is coming — and you are the main course. You are a turkey
escaping the farm: outrun the farmer, dodge the falling carving knives, leap
the glowing oven, hide in the haystacks, and collect corn on the way to the
forest 1200 metres away.

## How to play

- **Space / ↑ / W** — jump
- **↓ / S** — duck, and hide in a haystack when you are next to one
- **← → / A / D** — shuffle back and forth
- **M** — mute the synthesized sounds
- **Mouse** — click the Start and Run Again buttons

Three lives. The farmer closes in whenever you stumble — if he catches you,
or your lives run out, dinner is served. Reach 1200m and you escape to the
forest. Three stages grow harder as you run: the Farmyard, the Barn, and the
Kitchen.

## Play it

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080/
```

No network needed — every script, sound and image is local. All art is drawn
in code on canvas, and all sound is synthesized live with WebAudio.

## Layout

- `game/index.html` — page shell
- `game/style.css` — page chrome
- `game/src/config.js` — tuning constants and stages
- `game/src/audio.js` — synthesized sounds and music
- `game/src/input.js` — keyboard and mouse input
- `game/src/art.js` — canvas drawings of the turkey, farmer, oven, knives, farm
- `game/src/world.js` — hazards, pickups, the farmer's chase, collisions
- `game/src/game.js` — title / play / caught / escaped, HUD, loop, screenshots staging
- `game/src/main.js` — entry point
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real browser renders of this game
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged from the kit

## License

MIT — see `LICENSE`.
