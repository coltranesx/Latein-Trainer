/** @import { TranslationQuestion } from './types.js' */

const MAX_ATTEMPTS = 2;

/**
 * @typedef {object} TranslationState
 * @property {TranslationQuestion} question
 * @property {'predicate' | 'subject' | 'build' | 'done'} step
 * @property {readonly number[]} wrongTokens   tokens tapped by mistake in the current step
 * @property {readonly number[]} placed        card indexes in answer order
 * @property {number} attempts
 * @property {number | null} firstError        position of the first wrong card after a check
 * @property {'correct' | 'partial' | 'wrong' | null} outcome
 *
 * @typedef {{ type: 'token', index: number } | { type: 'card', index: number }
 *   | { type: 'undo' } | { type: 'check' }} TranslationEvent
 */

/** @param {TranslationQuestion} question @returns {TranslationState} */
export function startTranslation(question) {
  return {
    question,
    step: 'predicate',
    wrongTokens: [],
    placed: [],
    attempts: 0,
    firstError: null,
    outcome: null,
  };
}

/** @param {TranslationState} state */
export const placedCards = (state) => state.placed.map((index) => state.question.cards[index]);

/**
 * Position of the first card that no accepted solution allows, or null if the answer is right.
 * @param {readonly string[]} given
 * @param {readonly string[]} solutions  cards joined by "|"
 */
function findFirstError(given, solutions) {
  let longestMatch = 0;
  for (const solution of solutions) {
    const expected = solution.split('|');
    let match = 0;
    while (match < given.length && given[match] === expected[match]) match++;
    if (match === given.length && match === expected.length) return null;
    longestMatch = Math.max(longestMatch, match);
  }
  return longestMatch;
}

/** @param {TranslationState} state @param {number} index @returns {TranslationState} */
function tapToken(state, index) {
  if (state.step !== 'predicate' && state.step !== 'subject') return state;
  const { predicate, subject } = state.question;
  const expected = state.step === 'predicate' ? predicate : subject;
  if (!expected.includes(index)) {
    return { ...state, wrongTokens: [...new Set([...state.wrongTokens, index])] };
  }
  const isSubjectNext = state.step === 'predicate' && subject.length > 0;
  return { ...state, step: isSubjectNext ? 'subject' : 'build', wrongTokens: [] };
}

/** @param {TranslationState} state @param {number} index @returns {TranslationState} */
function toggleCard(state, index) {
  const placed = state.placed.includes(index)
    ? state.placed.filter((card) => card !== index)
    : [...state.placed, index];
  return { ...state, placed, firstError: null };
}

/** @param {TranslationState} state @returns {TranslationState} */
function check(state) {
  if (state.placed.length === 0) return state;
  const attempts = state.attempts + 1;
  const firstError = findFirstError(placedCards(state), state.question.solutions);
  if (firstError === null) {
    return { ...state, attempts, step: 'done', outcome: attempts === 1 ? 'correct' : 'partial' };
  }
  const isOver = attempts === MAX_ATTEMPTS;
  return {
    ...state,
    attempts,
    firstError,
    step: isOver ? 'done' : 'build',
    outcome: isOver ? 'wrong' : null,
  };
}

/**
 * Pure transition function for one translation exercise.
 * @param {TranslationState} state
 * @param {TranslationEvent} event
 * @returns {TranslationState}
 */
export function reduceTranslation(state, event) {
  if (event.type === 'token') return tapToken(state, event.index);
  if (state.step !== 'build') return state;
  if (event.type === 'card') return toggleCard(state, event.index);
  if (event.type === 'undo') {
    return { ...state, placed: state.placed.slice(0, -1), firstError: null };
  }
  return check(state);
}
