import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildChoices } from '../../js/core/choices.js';
import { createCountdown } from '../../js/core/countdown.js';
import { createRandom, shuffle } from '../../js/core/random.js';
import { reduceTranslation, startTranslation } from '../../js/core/translation.js';

const option = (/** @type {string} */ id) => ({ id, label: id });

test('random is reproducible and shuffle keeps all items', () => {
  const items = [1, 2, 3, 4, 5, 6];
  assert.deepEqual(shuffle(items, createRandom(7)), shuffle(items, createRandom(7)));
  assert.deepEqual(shuffle(items, createRandom(7)).sort(), items);
});

test('buildChoices skips duplicates and also-correct options', () => {
  const { options, correctId } = buildChoices({
    correct: option('a'),
    candidates: ['a', 'b', 'b', 'x', 'c', 'd', 'e'].map(option),
    isAlsoCorrect: ({ id }) => id === 'x',
    random: createRandom(1),
  });
  assert.deepEqual(options.map(({ id }) => id).sort(), ['a', 'b', 'c', 'd']);
  assert.equal(correctId, 'a');
});

test('buildChoices fails loudly instead of showing fewer options', () => {
  const input = { candidates: ['b', 'c'].map(option), isAlsoCorrect: () => false };
  assert.throws(
    () => buildChoices({ ...input, correct: option('a'), random: createRandom(1) }),
    RangeError,
  );
});

test('countdown does not run while paused', () => {
  let time = 0;
  const countdown = createCountdown(1000, () => time);
  time = 400;
  countdown.pause();
  time = 5000;
  assert.equal(countdown.remainingMs(), 600);
  countdown.resume();
  time = 5500;
  assert.equal(countdown.remainingMs(), 100);
  time = 9000;
  assert.equal(countdown.remainingMs(), 0);
});

/** @type {import('../../js/core/types.js').TranslationQuestion} */
const sentence = {
  kind: 'translation',
  id: 't',
  itemId: 't',
  prompt: { key: 'plain' },
  word: 'Puer cantat.',
  explanation: [],
  timeLimitMs: null,
  tokens: ['Puer', 'cantat.'],
  predicate: [1],
  subject: [0],
  cards: ['singt', 'der Junge', 'singen'],
  solutions: ['der Junge|singt'],
  hint: 'cantat ist Singular.',
};

/** @param {import('../../js/core/translation.js').TranslationEvent[]} events */
const translate = (events) => events.reduce(reduceTranslation, startTranslation(sentence));
const solved = /** @type {const} */ ([
  { type: 'token', index: 1 },
  { type: 'token', index: 0 },
]);

test('translation leads from predicate to subject to building', () => {
  assert.deepEqual(translate([{ type: 'token', index: 0 }]).wrongTokens, [0]);
  assert.equal(translate([...solved]).step, 'build');
});

test('translation: right at once, right at second try, wrong twice', () => {
  const card = (/** @type {number} */ index) => /** @type {const} */ ({ type: 'card', index });
  const check = /** @type {const} */ ({ type: 'check' });
  assert.equal(translate([...solved, card(1), card(0), check]).outcome, 'correct');
  const failedOnce = [...solved, card(1), card(2), check];
  assert.equal(translate(failedOnce).firstError, 1);
  assert.equal(translate([...failedOnce, card(2), card(0), check]).outcome, 'partial');
  assert.equal(translate([...failedOnce, check]).outcome, 'wrong');
});
