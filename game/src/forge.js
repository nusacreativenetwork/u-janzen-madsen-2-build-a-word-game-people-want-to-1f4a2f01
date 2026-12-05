// Forging: what a word becomes. The relic's name comes from the word's dominant
// element and its length; its points come from the word's length, with a bonus
// when one element runs through the whole word (a pure forge) and when the word
// is long. Points: a word of n letters is worth n*n, doubled for a pure forge.
import { ELEMENTS } from './elements.js';

const RELIC_NAMES = {
  ember: ['Ember Charm', 'Ember Blade', 'Ember Crown', 'Ember Heart', 'Ember Forge'],
  tide: ['Tide Pearl', 'Tide Mirror', 'Tide Anchor', 'Tide Chalice', 'Tide Song'],
  leaf: ['Leaf Idol', 'Leaf Bow', 'Leaf Mask', 'Leaf Seed', 'Leaf Crown'],
  spark: ['Spark Lantern', 'Spark Key', 'Spark Bell', 'Spark Lens', 'Spark Crown'],
};

/** The element that appears most in `elements` (first one wins a tie). */
export function dominantElement(elements) {
  const counts = {};
  let best = elements[0];
  for (const element of elements) {
    counts[element] = (counts[element] ?? 0) + 1;
    if (counts[element] > counts[best]) best = element;
  }
  return best;
}

/** True when every element in the word is the same. */
export function isPureForge(elements) {
  return elements.every((element) => element === elements[0]);
}

/**
 * Forge a word into a relic: its name, its points and whether it was pure.
 * Longer words pick grander relic names.
 */
export function forgeRelic(word, elements) {
  const element = dominantElement(elements);
  const pure = isPureForge(elements);
  const names = RELIC_NAMES[element];
  const nameIndex = Math.min(names.length - 1, Math.max(0, word.length - 3));
  const base = word.length * word.length;
  const points = pure ? base * 2 : base;
  return {
    word,
    element,
    name: names[nameIndex],
    elementName: ELEMENTS[element].name,
    points,
    pure,
  };
}
