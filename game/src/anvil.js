// The anvil: the 6x6 board of letter tiles. A tile is a letter, an element and
// a spot on the board. Forging a word consumes its tiles; the anvil then turns
// 90 degrees clockwise, the remaining letters settle down, and fresh letters
// drop in from the top. A chain is a path of neighbouring tiles (8 directions),
// never reusing a tile.
import { createRandom, drawLetter } from './letterbag.js';
import { randomElement } from './elements.js';

export const BOARD_SIZE = 6;
export const MIN_WORD = 3;

/** A fresh board of random tiles from `seed`. */
export function createBoard(seed) {
  const random = createRandom(seed);
  const tiles = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      tiles.push({ row, col, letter: drawLetter(random), element: randomElement(random) });
    }
  }
  return { tiles, random, turns: 0 };
}

/** The tile at (row, col), or null outside the board. */
export function tileAt(board, row, col) {
  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return null;
  return board.tiles[row * BOARD_SIZE + col];
}

/** True when the two tiles touch, including diagonally, and are not the same tile. */
export function areNeighbours(a, b) {
  return a !== b && Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1;
}

/** The word spelled by a chain of tiles. */
export function chainWord(chain) {
  return chain.map((tile) => tile.letter).join('').toLowerCase();
}

/** The elements carried by a chain, in order. */
export function chainElements(chain) {
  return chain.map((tile) => tile.element);
}

/**
 * Forge a chain: remove its tiles, turn the whole anvil 90 degrees clockwise,
 * settle the survivors down and drop fresh letters in from the top. Returns the
 * forged word and the elements it carried.
 */
export function forgeChain(board, chain) {
  const word = chainWord(chain);
  const elements = chainElements(chain);
  const consumed = new Set(chain.map((tile) => tile.row * BOARD_SIZE + tile.col));
  // Turn the board: a tile at (row, col) moves to (col, 5 - row).
  const turned = new Array(BOARD_SIZE * BOARD_SIZE).fill(null);
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const index = row * BOARD_SIZE + col;
      if (consumed.has(index)) continue;
      const tile = board.tiles[index];
      const nextRow = col;
      const nextCol = BOARD_SIZE - 1 - row;
      turned[nextRow * BOARD_SIZE + nextCol] = { row: nextRow, col: nextCol, letter: tile.letter, element: tile.element };
    }
  }
  // Settle each column down, then fill the empty top cells with fresh letters.
  for (let col = 0; col < BOARD_SIZE; col += 1) {
    let write = BOARD_SIZE - 1;
    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      const tile = turned[row * BOARD_SIZE + col];
      if (tile) {
        turned[write * BOARD_SIZE + col] = { row: write, col, letter: tile.letter, element: tile.element };
        write -= 1;
      }
    }
    for (let row = write; row >= 0; row -= 1) {
      turned[row * BOARD_SIZE + col] = { row, col, letter: drawLetter(board.random), element: randomElement(board.random) };
    }
  }
  board.tiles = turned;
  board.turns += 1;
  return { word, elements };
}
