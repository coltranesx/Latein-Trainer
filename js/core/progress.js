/** @import { ItemProgress, Outcome, Progress, Random } from './types.js' */
import { weightedOrder } from './random.js';

/** Days until the next repetition after reaching level 1, 2, 3, 4. */
export const INTERVAL_DAYS = [1, 3, 7, 21];
const MAX_LEVEL = INTERVAL_DAYS.length;
/** Level 2 takes correct answers on two different days. */
const SECURE_LEVEL = 2;

/** Relative frequency of items in a new round. */
const WEIGHT = { weak: 4, due: 3, learning: 2, secure: 1 };

/** @type {Record<Outcome, 'up' | 'again' | 'down' | 'none'>} */
const EFFECT = {
  correct: 'up',
  partial: 'again',
  wrong: 'down',
  unknown: 'down',
  timeout: 'down',
  passed: 'none',
};

/**
 * The level rises only when the item is due, so practising often on one day does not count twice.
 * @param {ItemProgress} before
 * @param {{ isRecall: boolean, today: number }} answer
 * @returns {ItemProgress}
 */
function levelUp(before, { isRecall, today }) {
  const isRecalled = before.isRecalled || isRecall;
  if (today < before.due) return { ...before, isRecalled };
  const level = Math.min(before.level + 1, MAX_LEVEL);
  return { level, due: today + INTERVAL_DAYS[level - 1], isRecalled };
}

/**
 * @param {ItemProgress | undefined} item  undefined if it was never asked
 * @param {{ outcome: Outcome, isRecall: boolean, today: number }} answer
 * @returns {ItemProgress | null} null if the answer changes nothing
 */
export function recordOutcome(item, answer) {
  const effect = EFFECT[answer.outcome];
  if (effect === 'none') return null;
  const { today } = answer;
  const before = item ?? { level: 0, due: today, isRecalled: false };
  if (effect === 'up') return levelUp(before, answer);
  const level = effect === 'down' ? Math.max(0, before.level - 1) : before.level;
  return { ...before, level, due: today + 1 };
}

/** @param {ItemProgress | undefined} item @returns {'fresh' | 'started' | 'secure'} */
export function stateOf(item) {
  if (!item) return 'fresh';
  return item.level >= SECURE_LEVEL && item.isRecalled ? 'secure' : 'started';
}

/** @param {Progress} progress @param {readonly string[]} itemIds */
export function countStates(progress, itemIds) {
  const counts = { fresh: 0, started: 0, secure: 0 };
  for (const id of itemIds) counts[stateOf(progress[id])]++;
  return counts;
}

/**
 * From the second day on an item can be asked without options.
 * @param {ItemProgress | undefined} item
 * @param {number} today
 */
export const isReadyForRecall = (item, today) =>
  item !== undefined && (item.level > 1 || (item.level === 1 && item.due <= today));

/**
 * Items that were asked before and are due, the longest overdue first.
 * @template {{ id: string }} T
 * @param {readonly T[]} items
 * @param {Progress} progress
 * @param {number} today
 * @returns {T[]}
 */
export function dueItems(items, progress, today) {
  return items
    .filter(({ id }) => progress[id] && progress[id].due <= today)
    .sort((a, b) => progress[a.id].due - progress[b.id].due);
}

/**
 * Orders items for a round: weak ones tend to come first.
 * @template {{ id: string }} T
 * @param {readonly T[]} items
 * @param {{ progress: Progress, today: number, random: Random }} context
 * @returns {T[]}
 */
export function orderByNeed(items, { progress, today, random }) {
  const weightOf = (/** @type {T} */ { id }) => {
    const item = progress[id];
    if (!item || item.level === 0) return WEIGHT.weak;
    if (item.due <= today) return WEIGHT.due;
    return stateOf(item) === 'secure' ? WEIGHT.secure : WEIGHT.learning;
  };
  return weightedOrder(items, weightOf, random);
}

/** @param {unknown} value @returns {value is ItemProgress} */
function isItemProgress(value) {
  if (typeof value !== 'object' || value === null) return false;
  const { level, due, isRecalled } = /** @type {Partial<ItemProgress>} */ (value);
  const isLevel = Number.isInteger(level) && Number(level) >= 0 && Number(level) <= MAX_LEVEL;
  return isLevel && Number.isInteger(due) && typeof isRecalled === 'boolean';
}

/**
 * Validates progress read from storage; drops entries with an unknown shape.
 * @param {unknown} value
 * @returns {Progress}
 */
export function parseProgress(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([, item]) => isItemProgress(item)));
}
