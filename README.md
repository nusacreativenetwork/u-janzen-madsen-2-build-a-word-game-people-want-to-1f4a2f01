[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nusacreativenetwork/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nusacreativenetwork/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Anvil Words

A complete word game for the [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty on make.fun.

Chain letters on a 6×6 anvil into words and forge them into relics — but every word you forge turns the whole anvil 90°, so the board you just learned is gone and fresh letters drop in. Each letter carries an element (Ember, Tide, Leaf, Spark); a word of a single element is a pure forge worth double points. 90 seconds, as many relics as you can forge.

## Play

Open `game/index.html` in desktop Chrome (or serve the `game/` folder with any static server). No network, no build step.

- **Click tiles** next to each other to chain a word (click the last tile again to take it back)
- **Enter** or the FORGE button forges the word — **Backspace** undoes one tile, **Esc** clears the chain
- **Arrow keys** move a cursor, **Space** adds the tile under it
- **R** restarts after the round ends

## Structure

- `game/index.html` — the page: rules panel, board, score and relic list
- `game/styles.css` — the forge theme
- `game/src/dictionary.js` — the accepted word list
- `game/src/elements.js` — the four elements and their colours
- `game/src/letterbag.js` — seeded randomness and the letter draw
- `game/src/anvil.js` — the board: chaining, forging, turning, refilling
- `game/src/forge.js` — relic names and scoring
- `game/src/solver.js` — finds a word on the board (stages the screenshots)
- `game/src/render.js` — everything painted: board, HUD, overlays
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — staged states for the screenshots
- `game/src/main.js` — the controller: one 90-second round
- `main.ts` — the hand-in program (Node 22)

Original art, names and code, written for this bounty. MIT licensed.
