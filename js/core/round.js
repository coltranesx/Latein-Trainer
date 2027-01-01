/** @import { Answer, Outcome, Question, Result } from './types.js' */

/** @type {Readonly<Record<Outcome, number>>} */
export const POINTS = Object.freeze({
  correct: 10,
  partial: 5,
  wrong: -5,
  unknown: 0,
  timeout: 0,
  passed: 0,
});
export const PASSES_PER_ROUND = 1;
const CELEBRATION_ACCURACY = 0.8;

/**
 * @typedef {object} RoundState
 * @property {'asking' | 'feedback' | 'finished' | 'aborted'} phase
 * @property {readonly Question[]} questions
 * @property {number} index
 * @property {number} score
 * @property {number} scoreBefore   score before the last answer, for changing it
 * @property {number} passesLeft
 * @property {boolean} scored   false when repeating mistakes
 * @property {readonly Result[]} results
 *
 * revise: changes the last answer after a self-assessment
 * @typedef {{ type: 'answer', answer: Answer } | { type: 'revise', outcome: Outcome }
 *   | { type: 'timeout' } | { type: 'pass' } | { type: 'next' } | { type: 'abort' }} RoundEvent
 */

/**
 * @param {readonly Question[]} questions
 * @param {{ scored: boolean }} options
 * @returns {RoundState}
 */
export function startRound(questions, { scored }) {
  if (questions.length === 0) throw new RangeError('A round needs at least one question');
  return {
    phase: 'asking',
    questions,
    index: 0,
    score: 0,
    scoreBefore: 0,
    passesLeft: PASSES_PER_ROUND,
    scored,
    results: [],
  };
}

/**
 * @param {RoundState} state
 * @param {Answer} answer
 * @returns {RoundState}
 */
function record(state, answer) {
  const question = state.questions[state.index];
  const points = state.scored ? POINTS[answer.outcome] : 0;
  return {
    ...state,
    phase: 'feedback',
    scoreBefore: state.score,
    score: Math.max(0, state.score + points),
    results: [...state.results, { ...answer, question }],
  };
}

/** @param {RoundState} state @param {Outcome} outcome @returns {RoundState} */
function revise(state, outcome) {
  const last = state.results[state.results.length - 1];
  const before = { ...state, score: state.scoreBefore, results: state.results.slice(0, -1) };
  return record(before, { ...last, outcome });
}

/**
 * Pure transition function. An event that does not fit the current phase changes nothing.
 * @param {RoundState} state
 * @param {RoundEvent} event
 * @returns {RoundState}
 */
export function reduceRound(state, event) {
  const isRunning = state.phase === 'asking' || state.phase === 'feedback';
  if (event.type === 'abort') return isRunning ? { ...state, phase: 'aborted' } : state;
  if (event.type === 'next') return state.phase === 'feedback' ? advance(state) : state;
  if (event.type === 'revise') {
    return state.phase === 'feedback' ? revise(state, event.outcome) : state;
  }
  if (state.phase !== 'asking') return state;
  if (event.type === 'answer') return record(state, event.answer);
  if (event.type === 'timeout') return record(state, { outcome: 'timeout', given: null });
  if (state.passesLeft === 0) return state;
  return { ...record(state, { outcome: 'passed', given: null }), passesLeft: state.passesLeft - 1 };
}

/** @param {RoundState} state @returns {RoundState} */
function advance(state) {
  const isLast = state.index === state.questions.length - 1;
  return isLast
    ? { ...state, phase: 'finished' }
    : { ...state, phase: 'asking', index: state.index + 1 };
}

/** @param {RoundState} state */
export function summarize(state) {
  const count = (/** @type {Outcome[]} */ ...outcomes) =>
    state.results.filter((result) => outcomes.includes(result.outcome)).length;
  const correct = count('correct');
  const accuracy = correct / state.questions.length;
  return {
    correct,
    partial: count('partial'),
    wrong: count('wrong', 'unknown', 'timeout'),
    passed: count('passed'),
    accuracy,
    isCelebration: accuracy >= CELEBRATION_ACCURACY,
    mistakes: state.results.filter((result) => result.outcome !== 'correct'),
  };
}
