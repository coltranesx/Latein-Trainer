/** @import { AuthoredItem, ChoiceQuestion, Random, SentenceItem, TranslationQuestion } from '../core/types.js' */
import { buildChoices } from '../core/choices.js';
import { shuffle } from '../core/random.js';

/**
 * @param {AuthoredItem} item
 * @param {{ random: Random, timeLimitMs: number | null }} context
 * @returns {ChoiceQuestion}
 */
export function createAuthoredQuestion(item, { random, timeLimitMs }) {
  const toOption = (/** @type {string} */ label) => ({ id: label, label, latin: item.lateinisch });
  return {
    kind: 'choice',
    id: `authored:${item.id}`,
    itemId: item.id,
    prompt: { key: 'plain', params: { text: item.frage } },
    word: item.la ?? '',
    gloss: item.de ? { de: item.de } : undefined,
    explanation: [{ key: 'plain', params: { text: item.erklaerung } }],
    timeLimitMs,
    ...buildChoices({
      correct: toOption(item.richtig),
      candidates: item.falsch.map(toOption),
      isAlsoCorrect: () => false,
      random,
    }),
  };
}

/**
 * @param {SentenceItem} item
 * @param {{ random: Random }} context
 * @returns {TranslationQuestion}
 */
export function createTranslationQuestion(item, { random }) {
  return {
    kind: 'translation',
    id: `translation:${item.id}`,
    itemId: item.id,
    prompt: { key: 'promptTranslate' },
    word: item.la,
    tokens: item.la.split(' '),
    predicate: item.praedikat,
    subject: item.subjekt,
    cards: shuffle([...item.loesungen[0].split('|'), ...item.extra], random),
    solutions: item.loesungen,
    hint: item.hilfe,
    explanation: [
      { key: 'explainTranslation', params: { solution: item.deutsch } },
      { key: 'rule', params: { text: item.hilfe } },
    ],
    timeLimitMs: null,
  };
}
