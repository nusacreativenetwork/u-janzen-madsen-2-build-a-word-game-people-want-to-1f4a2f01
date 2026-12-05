// Rendering: paints the game state into the page's DOM. The board is built once
// (36 tile buttons) and updated in place; the HUD, word line and relic list are
// refreshed on every render so the screenshots always show the live state.
import { BOARD_SIZE } from './anvil.js';
import { ELEMENTS } from './elements.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createRenderer() {
  const boardEl = document.getElementById('board');
  const scoreEl = document.getElementById('score');
  const timeEl = document.getElementById('time');
  const turnsEl = document.getElementById('turns');
  const currentTextEl = document.getElementById('current-text');
  const messageEl = document.getElementById('message');
  const relicsEl = document.getElementById('relics');
  const relicsEmptyEl = document.getElementById('relics-empty');
  const forgeBtn = document.getElementById('forge-btn');
  const clearBtn = document.getElementById('clear-btn');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayBody = document.getElementById('overlay-body');
  const overlayStats = document.getElementById('overlay-stats');
  const overlayBtn = document.getElementById('overlay-btn');
  const statusEl = document.getElementById('status');

  const tileEls = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.dataset.row = String(row);
      tile.dataset.col = String(col);
      const letter = document.createElement('span');
      letter.className = 'letter';
      const elem = document.createElement('span');
      elem.className = 'elem';
      tile.append(letter, elem);
      boardEl.append(tile);
      tileEls.push(tile);
    }
  }

  /** Paint one frame of `state` (the game controller's live state). */
  function render(state) {
    state.board.tiles.forEach((tile, index) => {
      const el = tileEls[index];
      const element = ELEMENTS[tile.element];
      el.className = `tile ${tile.element}`;
      el.querySelector('.letter').textContent = tile.letter;
      el.querySelector('.elem').textContent = element.symbol;
      el.setAttribute('aria-label', `${tile.letter}, ${element.name}`);
      const order = state.chain.findIndex((t) => t.row === tile.row && t.col === tile.col);
      if (order >= 0) {
        el.classList.add('selected');
        if (order === state.chain.length - 1) el.classList.add('last');
        let orderEl = el.querySelector('.order');
        if (!orderEl) {
          orderEl = document.createElement('span');
          orderEl.className = 'order';
          el.append(orderEl);
        }
        orderEl.textContent = String(order + 1);
      } else {
        const orderEl = el.querySelector('.order');
        if (orderEl) orderEl.remove();
      }
      if (state.cursor && state.cursor.row === tile.row && state.cursor.col === tile.col) {
        el.classList.add('cursor');
      }
      if (state.invalidTiles && state.invalidTiles.has(tile.row * BOARD_SIZE + tile.col)) {
        el.classList.add('invalid');
      }
    });
    scoreEl.textContent = String(state.score);
    timeEl.textContent = String(Math.max(0, Math.ceil(state.timeLeft)));
    timeEl.classList.toggle('low', state.timeLeft <= 15 && state.screen === SCREEN_PLAY);
    turnsEl.textContent = String(state.board.turns);
    currentTextEl.textContent = state.currentWord ? state.currentWord.toUpperCase() : '—';
    currentTextEl.className = state.wordValid === true ? 'valid' : state.wordValid === false ? 'invalid' : '';
    messageEl.textContent = state.message;
    forgeBtn.disabled = state.screen !== SCREEN_PLAY || state.chain.length < 3;
    clearBtn.disabled = state.screen !== SCREEN_PLAY || state.chain.length === 0;
    relicsEl.innerHTML = '';
    for (const relic of state.relics) {
      const li = document.createElement('li');
      if (relic.pure) li.className = 'pure';
      const name = document.createElement('span');
      name.className = 'relic-name';
      name.textContent = `${relic.pure ? '★ PURE FORGE — ' : ''}${relic.name}`;
      const word = document.createElement('span');
      word.className = 'relic-word';
      word.textContent = `${relic.word.toUpperCase()} · ${relic.elementName}`;
      const points = document.createElement('span');
      points.className = 'relic-points';
      points.textContent = ` +${relic.points} pts`;
      li.append(name, document.createElement('br'), word, points);
      relicsEl.append(li);
    }
    relicsEmptyEl.style.display = state.relics.length === 0 ? '' : 'none';
  }

  /** The title overlay: the game's name, its twist and the start button. */
  function showTitle() {
    overlay.hidden = false;
    overlayTitle.textContent = '⚒ ANVIL WORDS';
    overlayBody.textContent = 'Chain letters into words and forge them into relics — but every word you forge turns the whole anvil 90°, so the board you just learned is gone. One element through a whole word is a pure forge, worth double.';
    overlayStats.innerHTML = '<b>90 seconds</b> · words of 3+ letters · mouse or keyboard';
    overlayBtn.textContent = 'START FORGING';
  }

  /** The game-over overlay with the final tally. */
  function showGameOver(stats) {
    overlay.hidden = false;
    overlayTitle.textContent = 'THE ANVIL COOLS';
    overlayBody.textContent = 'Time is up. Here is what you forged.';
    overlayStats.innerHTML =
      `<b>Score:</b> ${stats.score}<br>` +
      `<b>Relics forged:</b> ${stats.relics}<br>` +
      `<b>Best word:</b> ${stats.bestWord} (+${stats.bestPoints} pts)<br>` +
      `<b>Pure forges:</b> ${stats.pureForges} &nbsp; <b>Anvil turns:</b> ${stats.turns}`;
    overlayBtn.textContent = 'FORGE AGAIN (R)';
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function announce(message) {
    statusEl.textContent = message;
  }

  return { render, showTitle, showGameOver, hideOverlay, announce, overlayBtn, tileEls, forgeBtn, clearBtn };
}
