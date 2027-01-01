/** @import { Random } from './types.js' */

/**
 * Deterministic random source (mulberry32).
 * @param {number} seed
 * @returns {Random}
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/**
 * Fisher-Yates shuffle that leaves the input untouched.
 * @template T
 * @param {readonly T[]} items
 * @param {Random} random
 * @returns {T[]}
 */
export function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * @template T
 * @param {readonly T[]} items
 * @param {Random} random
 * @returns {T}
 */
export function pick(items, random) {
  if (items.length === 0) throw new RangeError('pick needs at least one item');
  return items[Math.floor(random() * items.length)];
}

/**
 * Orders items so that heavier ones tend to come first (weighted sampling without replacement).
 * @template T
 * @param {readonly T[]} items
 * @param {(item: T) => number} weightOf  must return a positive number
 * @param {Random} random
 * @returns {T[]}
 */
export function weightedOrder(items, weightOf, random) {
  return items
    .map((item) => ({ item, rank: random() ** (1 / weightOf(item)) }))
    .sort((a, b) => b.rank - a.rank)
    .map(({ item }) => item);
}
