import assert from 'node:assert/strict';
import { test } from 'node:test';
import { learnedItem } from '../../js/core/learning.js';
import { reduceRound, startRound } from '../../js/core/round.js';

/** @import { Outcome, Question } from '../../js/core/types.js' */

const TODAY = 5;
const shared = {
  id: 'q',
  itemId: 'w',
  prompt: { key: 'plain' },
  word: 'w',
  explanation: [],
  timeLimitMs: null,
};
/** @type {Record<Question['kind'], Question>} */
const QUESTIONS = {
  choice: { ...shared, kind: 'choice', options: [], correctId: 'a' },
  recall: { ...shared, kind: 'recall', answer: 'a', timeLimitMs: null },
  typed: {
    ...shared,
    kind: 'typed',
    stem: '',
    ending: 'a',
    accepted: ['a'],
    notes: {},
  },
  translation: {
    ...shared,
    kind: 'translation',
    tokens: [],
    predicate: [],
    subject: [],
    cards: [],
    solutions: [],
    hint: '',
  },
};

/** @param {Question} question @param {Outcome} outcome @param {boolean} [scored] */
const answered = (question, outcome, scored = true) =>
  reduceRound(startRound([question], { scored }), {
    type: 'answer',
    answer: { outcome, given: null },
  });

test('only answers without options count as recalled', () => {
  const recalled = Object.values(QUESTIONS).filter(
    (question) => learnedItem(answered(question, 'correct'), undefined, TODAY)?.isRecalled,
  );
  assert.deepEqual(
    recalled.map(({ kind }) => kind),
    ['recall', 'typed'],
  );
});

test('repeating mistakes and skipping teach nothing', () => {
  assert.equal(learnedItem(answered(QUESTIONS.choice, 'correct', false), undefined, TODAY), null);
  assert.equal(learnedItem(answered(QUESTIONS.choice, 'passed'), undefined, TODAY), null);
});

test('a changed self-assessment replaces the first one', () => {
  const before = { level: 1, due: TODAY, isRecalled: false };
  const first = answered(QUESTIONS.recall, 'correct');
  const changed = reduceRound(first, { type: 'revise', outcome: 'unknown' });
  assert.deepEqual(learnedItem(first, before, TODAY), { level: 2, due: 8, isRecalled: true });
  assert.deepEqual(learnedItem(changed, before, TODAY), { level: 0, due: 6, isRecalled: false });
});
