import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayNumber } from '../../js/core/day.js';
import {
  countStates,
  dueItems,
  isReadyForRecall,
  orderByNeed,
  parseProgress,
  recordOutcome,
  stateOf,
} from '../../js/core/progress.js';
import { createRandom } from '../../js/core/random.js';

/** @import { ItemProgress, Outcome } from '../../js/core/types.js' */

/** @param {[number, Outcome, boolean?][]} answers  day, outcome, without options */
const learn = (answers) =>
  answers.reduce(
    (item, [today, outcome, isRecall = false]) =>
      recordOutcome(item, { outcome, isRecall, today }) ?? item,
    /** @type {ItemProgress | undefined} */ (undefined),
  );

test('the level rises at most once a day, in steps of 1, 3, 7 and 21 days', () => {
  assert.deepEqual(learn([[5, 'correct']]), { level: 1, due: 6, isRecalled: false });
  assert.equal(
    learn([
      [5, 'correct'],
      [5, 'correct'],
    ])?.level,
    1,
  );
  const days = /** @type {[number, Outcome][]} */ ([
    [5, 'correct'],
    [6, 'correct'],
    [9, 'correct'],
    [16, 'correct'],
  ]);
  assert.deepEqual(learn(days.slice(0, 2)), { level: 2, due: 9, isRecalled: false });
  assert.equal(learn(days.slice(0, 3))?.due, 16);
  assert.deepEqual(learn(days), { level: 4, due: 37, isRecalled: false });
  assert.deepEqual(learn([...days, [37, 'correct']]), { level: 4, due: 58, isRecalled: false });
});

test('mistakes cost one level, a second try none; both come back tomorrow', () => {
  const days = /** @type {[number, Outcome][]} */ ([
    [5, 'correct'],
    [6, 'correct'],
  ]);
  for (const outcome of /** @type {const} */ (['wrong', 'unknown', 'timeout'])) {
    assert.deepEqual(learn([...days, [9, outcome]]), { level: 1, due: 10, isRecalled: false });
  }
  assert.deepEqual(learn([...days, [9, 'partial']]), { level: 2, due: 10, isRecalled: false });
  assert.deepEqual(
    learn([
      [5, 'wrong'],
      [5, 'correct'],
    ]),
    { level: 0, due: 6, isRecalled: false },
  );
});

test('skipping changes nothing', () => {
  assert.equal(learn([[5, 'passed']]), undefined);
  assert.deepEqual(
    learn([
      [5, 'correct'],
      [6, 'passed'],
    ]),
    learn([[5, 'correct']]),
  );
});

test('secure takes two days and one answer without options', () => {
  assert.equal(stateOf(undefined), 'fresh');
  assert.equal(
    stateOf(
      learn([
        [5, 'correct'],
        [6, 'correct'],
      ]),
    ),
    'started',
  );
  assert.equal(
    stateOf(
      learn([
        [5, 'correct'],
        [6, 'correct', true],
      ]),
    ),
    'secure',
  );
  const progress = {
    a: { level: 2, due: 1, isRecalled: true },
    b: { level: 0, due: 1, isRecalled: false },
  };
  assert.deepEqual(countStates(progress, ['a', 'b', 'c']), { fresh: 1, started: 1, secure: 1 });
});

test('questions without options start on the second day', () => {
  const item = learn([[5, 'correct']]);
  assert.equal(isReadyForRecall(item, 5), false);
  assert.equal(isReadyForRecall(item, 6), true);
  assert.equal(isReadyForRecall(undefined, 6), false);
  assert.equal(isReadyForRecall(learn([[5, 'wrong']]), 6), false);
});

test('due items: only those asked before, the longest overdue first', () => {
  const at = (/** @type {number} */ due) => ({ level: 1, due, isRecalled: false });
  const items = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  const due = dueItems(items, { a: at(7), b: at(3), c: at(8) }, 7);
  assert.deepEqual(due, [{ id: 'b' }, { id: 'a' }]);
});

test('weak items come first most often, secure ones least often', () => {
  const progress = {
    secure: { level: 3, due: 50, isRecalled: true },
    learning: { level: 1, due: 50, isRecalled: false },
    due: { level: 1, due: 7, isRecalled: false },
    weak: { level: 0, due: 50, isRecalled: false },
  };
  const items = Object.keys(progress).map((id) => ({ id }));
  const random = createRandom(5);
  const firsts = { weak: 0, due: 0, learning: 0, secure: 0 };
  for (let i = 0; i < 4000; i++) {
    const [{ id }] = orderByNeed(items, { progress, today: 7, random });
    firsts[/** @type {keyof typeof firsts} */ (id)]++;
  }
  // The weights are 4, 3, 2 and 1, so the shares are 40, 30, 20 and 10 percent.
  for (const [id, share] of Object.entries({ weak: 0.4, due: 0.3, learning: 0.2, secure: 0.1 })) {
    const actual = firsts[/** @type {keyof typeof firsts} */ (id)] / 4000;
    assert.ok(Math.abs(actual - share) < 0.03, `${id}: ${actual}`);
  }
});

test('the day number follows the local calendar, not 24 hours', () => {
  const day = (/** @type {number} */ month, /** @type {number} */ date, hour = 0, minute = 0) =>
    dayNumber(new Date(2027, month, date, hour, minute));
  assert.equal(day(0, 1, 0, 1), day(0, 1, 23, 59));
  assert.equal(day(0, 2) - day(0, 1, 23, 59), 1);
  for (const month of [2, 9]) assert.equal(day(month, 31) - day(month, 1), 30);
});

test('parseProgress drops entries with an unknown or old shape', () => {
  const good = { level: 1, due: 20000, isRecalled: false };
  const broken = {
    old: { streak: 1, seen: 2, correct: 1 },
    high: { ...good, level: 9 },
    none: null,
  };
  assert.deepEqual(parseProgress({ good, ...broken }), { good });
  assert.deepEqual(parseProgress('nonsense'), {});
});
