# 🌻 Sunglow Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/Limit99/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/Limit99/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original gardening game built for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on make.fun.

## The game

You inherit a patch of sunny soil in **Sunglow Garden**. Plant **Star Turnips**,
**Sunpetals**, **Moonberries**, **Ember Chilis** and **Dewmelons**; water them so they
grow through four visible stages; chase off aphids and beetles; pull weeds; and sell
your harvest to beat the season goal of **200 coins in 7 days**. Every season crowns
a different crop — plant what the season rewards, and it sells for 50% more.

- **5×4 beds (20 plots)** — click to plant, water, harvest, or clear trouble.
- **Five original crops** — 1 to 5 days to grow, seed costs 1–14 coins, sale prices 4–32.
- **Water that carries between days** — soil dries out; rain refills it; a dry crop wilts.
- **Pests & weeds** — they appear overnight and eat growth until you clear them.
- **Shop & upgrades** — buy seeds, a big watering can, fertilizer, a scarecrow, a sprinkler, and a whole extra row of beds.
- **Season calendar on screen** — day 1–7, weather, the in-season crop, and a live goal bar.
- **WebAudio sounds** generated in code — no audio files, no network.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server).
No network requests, no build step, no cookies — everything runs from the files in `game/`.

| Input | Action |
|---|---|
| Click a bed | Plant / water / harvest / clear, depending on the tool in hand |
| 1–5 | Pick a seed (Star Turnip, Sunpetal, Moonberry, Ember Chili, Dewmelon) |
| W / H / X | Watering can / harvest basket / clear tool |
| N | End the day (crops grow, soil dries, pests may arrive) |
| S | Sell the whole harvest basket |
| M | Mute / unmute |

## Files

- `game/index.html` + `game/css/style.css` — page and HUD styling
- `game/js/config.js` — every tuning number in one place
- `game/js/plants.js` — the five crops: growth time, prices, stages
- `game/js/seasons.js` — seasons, the day calendar and weather
- `game/js/soil.js` — one bed: planting, watering, wilting, overnight growth
- `game/js/pests.js` — where pests appear and what they cost
- `game/js/shop.js` — seeds and upgrades
- `game/js/audio.js` — generated WebAudio sounds (no audio files)
- `game/js/save.js` — save & load via localStorage (guarded)
- `game/js/render.js` — all canvas drawing: beds, plants, water, pests
- `game/js/input.js` — mouse + keyboard input and hotkeys
- `game/js/shots.js` — screenshot scenes (`?shot=cover|harvest|pest|shop&seed=…`)
- `game/js/main.js` — game loop, state, HUD, plot actions and the day cycle

## Screenshots

Real renders of the game in a browser (see `shots.json` for the scene each one stages):

1. `1-cover.jpg` — full garden: crops at every stage, watering can in hand, seeds + basket + season calendar
2. `2-harvest.jpg` — a big harvest morning: many ripe crops, full basket
3. `3-pest.jpg` — pests, weeds and one wilted crop to rescue
4. `4-shop.jpg` — late season: upgrades bought, sprinkler + scarecrow in play

## License

MIT — see [LICENSE](LICENSE).
