import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reduceRound, startRound, summarize } from '../../js/core/round.js';

/** @returns {import('../../js/core/types.js').ChoiceQuestion} */
const question = (/** @type {string} */ id) => ({
  kind: 'choice',
  id,
  itemId: id,
  prompt: { key: 'plain' },
  word: id,
  explanation: [],
  timeLimitMs: null,
  options: [],
  correctId: 'a',
});
const questions = ['q1', 'q2', 'q3'].map(question);

/** @param {import('../../js/core/round.js').RoundEvent[]} events */
const play = (events, scored = true) =>
  events.reduce(reduceRound, startRound(questions, { scored }));

const right = /** @type {const} */ ({
  type: 'answer',
  answer: { outcome: 'correct', given: 'x' },
});
const wrong = /** @type {const} */ ({
  type: 'answer',
  answer: { outcome: 'wrong', given: 'y' },
});
const next = /** @type {const} */ ({ type: 'next' });
const pass = /** @type {const} */ ({ type: 'pass' });

test('scores +10 and -5 and never drops below zero', () => {
  assert.equal(play([wrong]).score, 0);
  assert.equal(play([right, next, wrong]).score, 5);
});

test('timeout is a mistake without point loss', () => {
  const state = play([right, next, { type: 'timeout' }]);
  assert.equal(state.score, 10);
  assert.equal(summarize(state).wrong, 1);
});

test('a second answer, pass or timeout during feedback changes nothing', () => {
  const state = play([right]);
  for (const event of /** @type {const} */ ([wrong, pass, { type: 'timeout' }])) {
    assert.equal(reduceRound(state, event), state);
  }
});

test('next is ignored while a question is open', () => {
  const state = play([]);
  assert.equal(reduceRound(state, next), state);
});

test('right at the second try is neither right nor wrong', () => {
  const state = play([{ type: 'answer', answer: { outcome: 'partial', given: 'x' } }]);
  const { correct, partial, wrong } = summarize(state);
  assert.deepEqual([correct, partial, wrong], [0, 1, 0]);
});

test('a self-assessment can be changed without counting twice', () => {
  const known = play([right, next, right]);
  const changed = reduceRound(known, { type: 'revise', outcome: 'unknown' });
  assert.equal(known.score, 20);
  assert.equal(changed.score, 10);
  assert.deepEqual(
    changed.results.map(({ outcome }) => outcome),
    ['correct', 'unknown'],
  );
  const open = play([]);
  assert.equal(reduceRound(open, { type: 'revise', outcome: 'unknown' }), open);
});

test('only one pass per round', () => {
  const state = play([pass, next]);
  assert.equal(state.passesLeft, 0);
  assert.equal(reduceRound(state, pass), state);
});

test('an aborted or finished round accepts no further events', () => {
  const aborted = play([right, { type: 'abort' }]);
  const finished = play([right, next, right, next, right, next]);
  assert.equal(aborted.phase, 'aborted');
  assert.equal(finished.phase, 'finished');
  for (const state of [aborted, finished]) {
    for (const event of [right, next, pass]) assert.equal(reduceRound(state, event), state);
  }
});

test('repeating mistakes does not score; summary lists everything not fully correct', () => {
  const state = play([right, next, pass, next, wrong, next], false);
  assert.equal(state.score, 0);
  const summary = summarize(state);
  assert.deepEqual(
    summary.mistakes.map((result) => result.question.id),
    ['q2', 'q3'],
  );
  assert.equal(summary.isCelebration, false);
});
