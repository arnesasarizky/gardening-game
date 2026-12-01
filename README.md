# 🌱 TUMBUH — Kebun Empat Musim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/arnesasarizky/gardening-game/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/arnesasarizky/gardening-game/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete 2D canvas gardening game for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200). Original art, sounds and names — no copied assets, no network requests, fully offline.

## The game

Click a bed to plant a seed, water it with the can, harvest when ripe, sell for coins, buy more seeds. Four seasons (Semi, Panas, Gugur, Dingin) cycle every 7 days, and each crop pays double in its favourite season — so the real choice is what to plant *now* versus what the season rewards.

- **7 crops** with different growth times, water needs, yields and season bonuses (Wortel, Stroberi, Tomat, Cabai, Kubis, Labu, Bunga Matahari)
- **Soil moisture that carries between days** — wet soil grows faster, dry soil stalls
- **Watering can** with a refillable tank (refill at the well), **compost** for a growth boost, **weeds** to clear by hand
- **Day cycle** with an End Day button and a day summary (growth, ripening, weeds, earnings, season change)
- **Seed + harvest inventories**, a seed shop, and a sell-all market at season-adjusted prices
- **Season calendar strip** across the top, goal tracker (500 coins = Panen Raya)
- WebAudio bleeps, particles, pause (P), instant restart (R), keyboard + mouse

## Play

Serve `game/` with any static server and open `game/index.html`, for example:

```sh
python3 -m http.server 8080 -d game
```

No build step, no dependencies.

## Layout

- `game/index.html` — the page
- `game/src/` — one job per file: `config`, `crops`, `seasons`, `soil`, `shop`, `input`, `audio`, `particles`, `render`, `hud`, `shots`, `main`
- `screenshots/` — 4 real renders of the game's own code
- `main.ts` — the make.fun entry program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
