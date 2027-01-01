/** @import { TextRef, TypedQuestion } from './types.js' */

/** Length mark, and the dot that remains when a Turkish capital I is lowercased. */
const IGNORED_MARKS = /[\u0304\u0307]/g;

/** Length marks, capitals and the Turkish dotless i make no difference. @param {string} text */
const normalizeInput = (text) =>
  text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(IGNORED_MARKS, '')
    .replaceAll('\u0131', 'i')
    .normalize('NFC');

/** True if one added, missing or changed letter separates the words. @param {string} a @param {string} b */
function isOneLetterOff(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const skip = (/** @type {string} */ text, /** @type {number} */ count) =>
    text.slice(start + count);
  if (a.length === b.length) return skip(a, 1) === skip(b, 1);
  return a.length > b.length ? skip(a, 1) === skip(b, 0) : skip(a, 0) === skip(b, 1);
}

/**
 * A slip is a wrong letter inside the stem while the ending is right. Everything that touches
 * the ending is a real mistake, because the ending is what the exercise is about.
 * @param {TypedQuestion} question
 * @param {string} given
 */
function isSlip({ stem, ending }, given) {
  if (!stem || !ending || !given.endsWith(ending)) return false;
  const givenStem = given.slice(0, -ending.length);
  return givenStem.at(-1) === stem.at(-1) && isOneLetterOff(givenStem, stem);
}

/**
 * @param {TypedQuestion} question
 * @param {string} input
 * @returns {{ verdict: 'empty' | 'correct' | 'slip' | 'wrong', note?: TextRef }}
 */
export function judgeTyped(question, input) {
  const given = normalizeInput(input);
  if (given === '') return { verdict: 'empty' };
  if (question.accepted.includes(given)) return { verdict: 'correct' };
  const note = Object.hasOwn(question.notes, given) ? question.notes[given] : undefined;
  if (!note && isSlip(question, given)) return { verdict: 'slip' };
  return { verdict: 'wrong', note };
}
