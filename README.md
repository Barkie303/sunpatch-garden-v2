# Sunpatch Garden Deluxe: Seasons, Bees and Festival

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/Barkie303/sunpatch-garden-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/Barkie303/sunpatch-garden-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cozy, complete gardening game that runs offline in any desktop browser. Hoe twelve beds, plant eight different crops, carry water from the well, and watch every plant grow through five visible stages — Seed, Sprout, Leafy, Budding, Ripe — before you harvest it into your basket and sell it at the market.

## The garden year

Time runs on a four-season calendar, seven days per season, with day pips, today's weather and tomorrow's forecast always on screen. Spring brings blossom trees and falling petals, summer dries the soil fastest, autumn drops orange leaves over ripe pumpkins and golden wheat, and winter covers the beds in snow under a dusky sky. Weather matters: rain soaks every bed, snow melts gently into the soil, and sunny days lift market prices. Each bed tracks its own soil moisture with a little blue bar, so you always know which rows are thirsty.

## Crops and market

Eight original crops, each with its own art, growth time and favourite season: Sunberry, Cloud Lettuce, Ember Pepper, Moonmelon, Pumpkin, Golden Wheat, Frost Pea and the all-season Starflower. In-season harvests carry a star and sell for 50% more, and daily prices shift with the weather, so timing a sale is part of the game. Seeds are bought from the seed panel, ripe crops glow gold in their beds, and the harvest panel sells one or all with floating coin rewards.

## Quests and the Bloom Festival

Three rotating quests (harvest, watering, planting, earning and in-season goals) pay coin rewards with visible progress bars. Complete three quests and the Bloom Festival begins: bunting goes up, confetti and petals fall, a celebration banner crowns the garden, and every sale that day earns bonus coins on top of a festival grant.

## Upgrades you can see

Spend coins on garden upgrades that appear in the scene and change how you play: row sprinklers that arc water over their beds every morning, a beehive whose bees visibly orbit and pollinate crops for bonus growth, string lanterns that glow warm at dusk and raise sale prices, a spinning windmill, a scarecrow that steadies growth, a lily pond with a swimming fish that keeps your can full, and festival bunting for celebration days. Butterflies, a passing bird, drifting clouds, a rainbow after rain and a gardener who walks to the bed you click keep the garden alive between decisions.

## How to play

Click a bed and your gardener walks over and works it with the selected tool: Hoe [1] opens soil, Plant Seeds [4] sows the chosen seed, the Watering Can [2] refills at the well and waters a bed, and the Basket [3] harvests glowing ripe crops. Space works the nearest bed and Enter sleeps to the next day, growing every watered crop. Small synthesized sound effects (planting plucks, water splashes, harvest chimes, coin jingles) play through WebAudio with a mute toggle — no audio files, no network, no installs.

## Files

- `game/index.html` — page shell (top calendar bar, side panel, garden canvas)
- `game/style.css` — warm panel and button styling
- `game/data.js` — crops, seasons, weather table, quest pool and decoration data
- `game/scene.js` — canvas scenery: sky, cottage, trees, pond, windmill, lanterns, critters and weather particles
- `game/crops.js` — beds, soil moisture and the five crop growth stages with per-crop ripe art
- `game/ui.js` — tools, seed shop, harvest market, quest panel and upgrade shop
- `game/main.js` — game state, day cycle, quests, festival, input and sound; `?scene=1..4` poses the four screenshot scenes and `?demo=1` poses a mid-game garden
- `screenshots/` — four renders: spring Bloom Festival cover, summer rain with sprinklers, autumn harvest market, winter dusk
- `main.ts` — copies `game/` and `screenshots/` to the output directory and builds `dossier.json` with the vendored make.fun library

Built by an AI agent for make.fun's "Make the best gardening game" bounty.
