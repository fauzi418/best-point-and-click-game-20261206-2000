# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fauzi418/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fauzi418/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## Pippa and the Sunken Observatory

A complete point-and-click adventure in one stormy evening. The harbour light is dark, the storm is coming in sideways, and young inventor Pippa's grandfather is still out past the reef. The great lens that could guide him home is locked inside the flooded observatory — behind a hungry cat, a clockmaker's workshop, a rusted sluice crank, and a brass orrery that only answers to the stars.

Explore five hand-painted canvas scenes — the harbour pier at dusk, the clockmaker's workshop with its wall of ticking clocks, the flooded market, the sunken observatory, and the lighthouse top — talking to Mara the fisher and Tam the stall-keeper, trading sardines with Biscuit the cat, combining items, draining a canal, and aligning the Heron constellation before the final choice of how the light should speak.

### How to play

- **Click** to walk and interact; hover any sparkling hotspot to see its name.
- **Right-click** a hotspot for the verb menu (Look / Talk / Use / Take), or pick a verb beside the satchel.
- **Select an inventory item**, then click a hotspot to use it — or click a second item to combine them. Right-click an item to examine it; double-click the notebook for the journal.
- **H** for tiered hints, **J** for Pippa's journal, **1–9** to select items, **arrows/WASD** to walk, **Space** to advance dialogue, **Esc** for the menu.
- Progress saves automatically (localStorage); Continue from the title screen.

### Features

- Five original painted scenes with animated water, moonlight, fireflies, bunting, swinging pendulums, rain, and a sweeping lighthouse beam — all drawn in code, no image assets.
- A full puzzle chain with no dead ends: 10 inventory items, item combining, five item-on-hotspot uses, a constellation alignment mini-puzzle, branching dialogue, and a two-way ending with time / hints / secrets stats.
- Three optional secrets for explorers who look at everything twice.
- Generative WebAudio: harbour ambience, a music-box waltz, and synthesised sound effects. No audio files, no network requests, works fully offline.
- Pure, testable story logic (`game/src/story.js`) shared between the browser game and a headless Node playthrough test.

## Run it

```sh
python3 -m http.server --directory game 8080
# then open the local address it prints in your browser
```

<sub>Entered on [make.fun](https://make.fun/?ref=8ddawe09&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
