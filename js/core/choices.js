/** @import { Option, Random } from './types.js' */
import { shuffle } from './random.js';

export const OPTION_COUNT = 4;

/**
 * Single source of multiple choice options. Guarantees exactly one correct option and no
 * duplicate labels; throws when the data cannot provide enough wrong options.
 *
 * @param {object} input
 * @param {Option} input.correct
 * @param {readonly Option[]} input.candidates  wrong options, most useful first
 * @param {(option: Option) => boolean} input.isAlsoCorrect  true if a candidate would be right too
 * @param {Random} input.random
 * @param {number} [input.count]
 * @returns {{ options: Option[], correctId: string }}
 */
export function buildChoices({ correct, candidates, isAlsoCorrect, random, count = OPTION_COUNT }) {
  const ids = new Set([correct.id]);
  const labels = new Set([correct.label]);
  /** @type {Option[]} */
  const wrong = [];
  for (const candidate of candidates) {
    if (wrong.length === count - 1) break;
    if (ids.has(candidate.id) || labels.has(candidate.label) || isAlsoCorrect(candidate)) continue;
    ids.add(candidate.id);
    labels.add(candidate.label);
    wrong.push(candidate);
  }
  if (wrong.length < count - 1) {
    throw new RangeError(`Not enough wrong options for "${correct.label}"`);
  }
  return { options: shuffle([correct, ...wrong], random), correctId: correct.id };
}
