// Boot and the game controller: one 90-second round of forging words on the
// anvil. The controller owns the state (screen, board, chain, score, relics,
// timer) and the actions the input and the screenshot staging both drive.
//
// ?seed=N fixes the board. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it and sets window.__shotReady.
import { BOARD_SIZE, MIN_WORD, areNeighbours, chainWord, createBoard, forgeChain, tileAt } from './anvil.js';
import { forgeRelic } from './forge.js';
import { isWord } from './dictionary.js';
import { createInput, stepCursor } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { stageShot } from './shots.js';

export const GAME_SECONDS = 90;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const renderer = createRenderer();

/** The live state the renderer paints. */
const state = {
  screen: SCREEN_TITLE,
  board: createBoard(seed),
  chain: [],
  cursor: { row: 2, col: 2 },
  score: 0,
  timeLeft: GAME_SECONDS,
  relics: [],
  message: 'Chain letters to begin.',
  currentWord: '',
  wordValid: null,
  invalidTiles: null,
  frozen: false,
};

let startedAt = 0;
let invalidUntil = 0;

function refreshWordLine() {
  state.currentWord = chainWord(state.chain);
  state.wordValid = state.chain.length < MIN_WORD ? null : isWord(state.currentWord);
}

function startGame(nextSeed) {
  state.board = createBoard(nextSeed);
  state.chain = [];
  state.score = 0;
  state.timeLeft = GAME_SECONDS;
  state.relics = [];
  state.message = 'Chain letters to begin.';
  state.invalidTiles = null;
  state.screen = SCREEN_PLAY;
  startedAt = performance.now();
  refreshWordLine();
  renderer.hideOverlay();
  renderer.announce('Playing. Forge words before the time runs out.');
  renderer.render(state);
}

/** Add the tile at (row, col) to the chain, or take it back off if it is last. */
function onTile(row, col) {
  if (state.screen !== SCREEN_PLAY || state.frozen) return;
  const tile = tileAt(state.board, row, col);
  if (!tile) return;
  const last = state.chain[state.chain.length - 1];
  if (last && last.row === row && last.col === col) {
    state.chain.pop();
    state.message = 'Tile taken back.';
  } else if (state.chain.some((t) => t.row === row && t.col === col)) {
    state.message = 'That letter is already in your word.';
  } else if (state.chain.length > 0 && !areNeighbours(last, tile)) {
    state.message = 'Tiles must touch the last letter you picked.';
  } else {
    state.chain.push(tile);
    state.cursor = { row, col };
    state.message = state.chain.length < MIN_WORD
      ? `Keep chaining — ${MIN_WORD - state.chain.length} more letter${MIN_WORD - state.chain.length === 1 ? '' : 's'} for a word.`
      : isWord(chainWord(state.chain)) ? 'A real word — forge it!' : 'Not a word yet — keep going or change it.';
  }
  refreshWordLine();
  renderer.render(state);
}

/** Forge the chained word into a relic, or fizzle with feedback when it is not one. */
function onForge() {
  if (state.screen !== SCREEN_PLAY || state.frozen) return;
  if (state.chain.length < MIN_WORD) {
    state.message = `A word needs at least ${MIN_WORD} letters.`;
    renderer.render(state);
    return;
  }
  const word = chainWord(state.chain);
  if (!isWord(word)) {
    state.message = `"${word.toUpperCase()}" is not a word — the forge fizzles. Try another chain.`;
    state.invalidTiles = new Set(state.chain.map((t) => t.row * BOARD_SIZE + t.col));
    invalidUntil = performance.now() + 400;
    state.chain = [];
    refreshWordLine();
    renderer.render(state);
    renderer.announce(state.message);
    return;
  }
  const forged = forgeChain(state.board, state.chain);
  const relic = forgeRelic(forged.word, forged.elements);
  state.score += relic.points;
  state.relics.unshift(relic);
  state.chain = [];
  state.message = relic.pure
    ? `★ PURE FORGE! "${relic.word.toUpperCase()}" became the ${relic.name} — +${relic.points} pts. The anvil turns!`
    : `"${relic.word.toUpperCase()}" became the ${relic.name} — +${relic.points} pts. The anvil turns!`;
  refreshWordLine();
  renderer.render(state);
  renderer.announce(state.message);
}

function onUndo() {
  if (state.screen !== SCREEN_PLAY || state.frozen) return;
  state.chain.pop();
  refreshWordLine();
  renderer.render(state);
}

function onClear() {
  if (state.screen !== SCREEN_PLAY || state.frozen) return;
  state.chain = [];
  state.message = 'Chain cleared.';
  refreshWordLine();
  renderer.render(state);
}

function endGame() {
  state.screen = SCREEN_OVER;
  state.chain = [];
  refreshWordLine();
  const best = state.relics.reduce((top, relic) => (relic.points > (top?.points ?? -1) ? relic : top), null);
  renderer.showGameOver({
    score: state.score,
    relics: state.relics.length,
    bestWord: best ? best.word.toUpperCase() : '—',
    bestPoints: best ? best.points : 0,
    pureForges: state.relics.filter((relic) => relic.pure).length,
    turns: state.board.turns,
  });
  renderer.announce(`Time up. Score ${state.score}, ${state.relics.length} relics forged.`);
  renderer.render(state);
}

function onOverlayButton() {
  startGame(Math.floor(Math.random() * 4294967296));
}

function onRestart() {
  if (state.screen === SCREEN_OVER || state.screen === SCREEN_PLAY) {
    startGame(Math.floor(Math.random() * 4294967296));
  }
}

/** The controller the screenshot staging drives (same actions a player uses). */
export const game = {
  state,
  startGame,
  onTile,
  onForge,
  onUndo,
  onClear,
  endGame,
  setTimeLeft(seconds) {
    state.timeLeft = seconds;
    startedAt = performance.now() - (GAME_SECONDS - seconds) * 1000;
  },
  showTitle() {
    state.screen = SCREEN_TITLE;
    renderer.showTitle();
  },
  freeze() {
    state.frozen = true;
  },
  render() {
    renderer.render(state);
  },
};

function runGame() {
  renderer.showTitle();
  renderer.render(state);
  renderer.announce('Anvil Words. Press Start or Enter to forge.');

  createInput(renderer, {
    onTile,
    onForge,
    onClear,
    onUndo,
    onOverlayButton,
    onRestart,
    onMoveCursor(dRow, dCol) {
      if (state.screen !== SCREEN_PLAY) return;
      state.cursor = stepCursor(state.cursor, dRow, dCol);
      renderer.render(state);
    },
    onSelectCursor() {
      if (state.screen !== SCREEN_PLAY) return;
      onTile(state.cursor.row, state.cursor.col);
    },
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    last = now;
    if (state.screen === SCREEN_PLAY && !state.frozen) {
      state.timeLeft = Math.max(0, GAME_SECONDS - (now - startedAt) / 1000);
      if (state.invalidTiles && now > invalidUntil) state.invalidTiles = null;
      if (state.timeLeft <= 0) endGame();
      else renderer.render(state);
    }
    void dt;
  }
  requestAnimationFrame(frame);
}

function runShot(name) {
  const scene = stageShot(name, game);
  state.frozen = true;
  let painted = 0;
  function paint() {
    renderer.render(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  void scene;
}

if (shot) runShot(shot);
else runGame();

// A handle for local play-testing only (used by the screenshot/test driver).
window.__anvil = game;
