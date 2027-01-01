/** @import { ItemProgress, Question } from './types.js' */
/** @import { RoundState } from './round.js' */
import { recordOutcome } from './progress.js';

/** Whether the learner answers without seeing options; needed for an item to become secure. */
/** @type {Record<Question['kind'], boolean>} */
const IS_RECALL = { choice: false, translation: false, recall: true, typed: true };

/**
 * New progress of the item that was answered last, or null if the answer changes nothing.
 * Repeating mistakes right away says little about memory, so it does not count.
 * @param {RoundState} state
 * @param {ItemProgress | undefined} before  progress before the question, also when the answer is revised
 * @param {number} today
 * @returns {ItemProgress | null}
 */
export function learnedItem(state, before, today) {
  if (!state.scored) return null;
  const { question, outcome } = state.results[state.results.length - 1];
  return recordOutcome(before, { outcome, isRecall: IS_RECALL[question.kind], today });
}
