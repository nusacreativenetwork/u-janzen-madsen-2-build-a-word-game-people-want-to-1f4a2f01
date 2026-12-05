// Input: mouse and keyboard, both driving the same actions. Clicking a tile
// adds it to the chain (clicking the last tile again takes it back off);
// arrow keys move a cursor, Space adds the tile under it, Enter forges,
// Backspace undoes one tile, Esc clears the chain, R restarts.
import { BOARD_SIZE, tileAt } from './anvil.js';

export function createInput(renderer, handlers) {
  for (const tileEl of renderer.tileEls) {
    tileEl.addEventListener('click', () => {
      const row = Number(tileEl.dataset.row);
      const col = Number(tileEl.dataset.col);
      handlers.onTile(row, col);
    });
  }
  renderer.forgeBtn.addEventListener('click', handlers.onForge);
  renderer.clearBtn.addEventListener('click', handlers.onClear);
  renderer.overlayBtn.addEventListener('click', handlers.onOverlayButton);

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      handlers.onMoveCursor(key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0, key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0);
    } else if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      if (key === ' ') handlers.onSelectCursor();
      else handlers.onForge();
    } else if (key === 'Backspace') {
      event.preventDefault();
      handlers.onUndo();
    } else if (key === 'Escape') {
      handlers.onClear();
    } else if (key === 'r' || key === 'R') {
      handlers.onRestart();
    }
  });
}

/** The board position a cursor step lands on, clamped to the board. */
export function stepCursor(cursor, dRow, dCol) {
  const row = Math.min(BOARD_SIZE - 1, Math.max(0, (cursor?.row ?? 0) + dRow));
  const col = Math.min(BOARD_SIZE - 1, Math.max(0, (cursor?.col ?? 0) + dCol));
  return { row, col };
}
