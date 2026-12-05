// The solver: finds a real word on the board by walking neighbouring tiles.
// Used only to stage the screenshots, so a shot shows words a player could
// actually forge; it never plays for the player in the live game.
import { BOARD_SIZE, tileAt } from './anvil.js';
import { isPrefix, isWord } from './dictionary.js';

const MAX_WORD = 7;

/** Walk every path from `tile`, calling `visit` for each listed word found. */
function walkPaths(board, tile, chain, word, used, visit) {
  const nextWord = word + tile.letter.toLowerCase();
  if (!isPrefix(nextWord)) return false;
  chain.push(tile);
  used.add(tile.row * BOARD_SIZE + tile.col);
  if (nextWord.length >= 3 && isWord(nextWord)) {
    if (visit([...chain], nextWord)) return true;
  }
  if (nextWord.length < MAX_WORD) {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const next = tileAt(board, tile.row + dr, tile.col + dc);
        if (next && !used.has(next.row * BOARD_SIZE + next.col)) {
          if (walkPaths(board, next, chain, nextWord, used, visit)) return true;
        }
      }
    }
  }
  chain.pop();
  used.delete(tile.row * BOARD_SIZE + tile.col);
  return false;
}

/**
 * The first listed word found on the board (longest words first: start tiles are
 * tried in order, but a path is only reported once it cannot grow longer).
 * Returns { chain, word } or null when no word is on the board.
 */
export function findWord(board, minLength = 3) {
  let best = null;
  for (const tile of board.tiles) {
    walkPaths(board, tile, [], '', new Set(), (chain, word) => {
      if (word.length >= minLength && (!best || word.length > best.word.length)) {
        best = { chain, word };
      }
      return false;
    });
  }
  return best;
}
