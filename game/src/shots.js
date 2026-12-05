// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh board, steered by the solver (which finds words a
// player could actually forge), so every frame is what a short game really
// looks like and the same seed always gives the same frame. The staged state
// is frozen before the screenshot is taken.
import { findWord } from './solver.js';

/** Forge one solver-found word through the controller's real actions. */
function forgeOneWord(game) {
  const found = findWord(game.state.board);
  if (!found) return false;
  for (const tile of found.chain) game.onTile(tile.row, tile.col);
  game.onForge();
  return true;
}

/** Start a game on the first seed (1..8) whose board holds a word. */
function startWithWord(game) {
  for (let seed = 1; seed <= 8; seed += 1) {
    game.startGame(seed);
    if (findWord(game.state.board)) return true;
  }
  return false;
}

/**
 * Set the game to the named scene (start, play or end; any other name is start).
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.startGame(1);
    game.showTitle();
    return { screen: 'title' };
  }
  startWithWord(game);
  if (name === 'play') {
    // Forge two words, then leave a third word chained and selected, mid-round.
    forgeOneWord(game);
    forgeOneWord(game);
    const next = findWord(game.state.board);
    if (next) {
      for (const tile of next.chain) game.onTile(tile.row, tile.col);
      game.state.message = `"${next.word.toUpperCase()}" is a real word — forge it!`;
    }
    game.setTimeLeft(47);
    game.freeze();
    game.render();
    return { screen: 'play' };
  }
  // End: forge until the board runs dry, then let the time run out.
  let forged = 0;
  while (forged < 8 && forgeOneWord(game)) forged += 1;
  game.setTimeLeft(0);
  game.endGame();
  game.freeze();
  game.render();
  return { screen: 'over' };
}
