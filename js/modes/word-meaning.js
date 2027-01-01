/** @import { ChoiceQuestion, Option, Random, RecallQuestion, Word } from '../core/types.js' */
import { buildChoices } from '../core/choices.js';
import { withoutLengthMarks } from '../core/length-marks.js';
import { shuffle } from '../core/random.js';

const PARENTHESES = /\([^)]*\)/g;
const LEADING_FILLER = /^(der|die|das|sich|etwas)\s+/;

/** Same dictionary word, regardless of length marks: "lūdus" in two lessons. @param {Word} word */
export const lemmaOf = (word) => withoutLengthMarks(word.la).toLowerCase();

/** @param {string} meaning */
const normalizeMeaning = (meaning) =>
  meaning.replace(PARENTHESES, '').trim().replace(LEADING_FILLER, '').toLowerCase();

/** @param {Word} word */
const labelOf = (word) => word.de.join(', ');

/**
 * True if `other` would also be an acceptable answer (or an unfair trap) for `word`.
 * @param {Word} word
 * @param {Word} other
 */
export function isInterchangeable(word, other) {
  if (lemmaOf(word) === lemmaOf(other)) return true;
  if (word.nichtMit?.includes(other.id) || other.nichtMit?.includes(word.id)) return true;
  const meanings = new Set(word.de.map(normalizeMeaning));
  return other.de.some((meaning) => meanings.has(normalizeMeaning(meaning)));
}

/** @param {Word} word @returns {Option} */
const toOption = (word) => ({
  id: word.id,
  label: labelOf(word),
  note: { key: 'noteOtherWord', params: { word: word.la, meaning: labelOf(word) } },
});

/** Fields that do not depend on how the word is asked. @param {Word} word */
const sharedFields = (word) => ({
  itemId: word.id,
  prompt: { key: 'promptMeaning' },
  word: word.la,
  info: word.info,
  explanation: [{ key: 'explainMeaning', params: { word: word.la, meaning: labelOf(word) } }],
});

/** The same question without options. @param {Word} word @returns {RecallQuestion} */
export const createRecallQuestion = (word) => ({
  ...sharedFields(word),
  kind: 'recall',
  id: `word-recall:${word.id}`,
  answer: labelOf(word),
  timeLimitMs: null,
});

/**
 * "What does this Latin word mean?" Wrong options prefer the same part of speech.
 * @param {Word} word
 * @param {readonly Word[]} pool
 * @param {{ random: Random, timeLimitMs: number | null }} context
 * @returns {ChoiceQuestion}
 */
export function createWordQuestion(word, pool, { random, timeLimitMs }) {
  const shuffled = shuffle(pool, random);
  const byId = new Map(pool.map((other) => [other.id, other]));
  const samePart = shuffled.filter((other) => other.art === word.art);
  const otherPart = shuffled.filter((other) => other.art !== word.art);
  return {
    ...sharedFields(word),
    kind: 'choice',
    id: `word-meaning:${word.id}`,
    timeLimitMs,
    ...buildChoices({
      correct: toOption(word),
      candidates: [...samePart, ...otherPart].map(toOption),
      isAlsoCorrect: (option) => {
        const other = byId.get(option.id);
        return other === undefined || isInterchangeable(word, other);
      },
      random,
    }),
  };
}

/**
 * Keeps the first word of each lemma so that no word is asked twice in a round.
 * @param {readonly Word[]} words
 */
export function uniqueLemmas(words) {
  /** @type {Map<string, Word>} */
  const byLemma = new Map();
  for (const word of words) if (!byLemma.has(lemmaOf(word))) byLemma.set(lemmaOf(word), word);
  return [...byLemma.values()];
}
