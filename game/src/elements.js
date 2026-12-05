// The four elements every letter tile carries. An element is a colour, a name and
// a symbol, and the mix of elements in a forged word decides which relic it makes.
export const ELEMENTS = {
  ember: { name: 'Ember', symbol: '▲', color: '#ff7a3c', dark: '#7a2d0c', glow: '#ffd9b0' },
  tide: { name: 'Tide', symbol: '●', color: '#3fb6ff', dark: '#0b3d5c', glow: '#c2e9ff' },
  leaf: { name: 'Leaf', symbol: '◆', color: '#7ddc4a', dark: '#1f4d12', glow: '#dcf7c2' },
  spark: { name: 'Spark', symbol: '✦', color: '#ffd23c', dark: '#6b4d00', glow: '#fff3b0' },
};

export const ELEMENT_KEYS = ['ember', 'tide', 'leaf', 'spark'];

/** The element of a tile, drawn from the four with equal odds. */
export function randomElement(random) {
  return ELEMENT_KEYS[Math.floor(random() * ELEMENT_KEYS.length)];
}
