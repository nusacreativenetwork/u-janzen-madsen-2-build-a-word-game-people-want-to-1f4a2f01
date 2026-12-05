// Seeded randomness and the letter bag: how letters are drawn when the anvil is
// filled and refilled. Letters follow rough English frequency so real words keep
// showing up, and a small mulberry32 generator makes a seed replay the same board.
export const LETTER_BAG =
  'EEEEEEEEEEEE' + 'AAAAAAA' + 'IIIIIII' + 'OOOOOO' + 'NNNNN' + 'RRRRR' + 'TTTTT' +
  'LLLL' + 'SSSS' + 'UUUU' + 'DDDD' + 'GGGG' + 'BBBB' + 'CCCC' + 'MMMM' + 'PPPP' +
  'FFFF' + 'HHHH' + 'VVV' + 'WW' + 'YY' + 'KK' + 'JJ' + 'XX' + 'QQ' + 'ZZ';

/** A tiny deterministic generator: same seed, same stream of numbers. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One letter drawn from the bag. */
export function drawLetter(random) {
  return LETTER_BAG[Math.floor(random() * LETTER_BAG.length)];
}
