/** @import { Answer, Result } from '../../core/types.js' */

/**
 * Contract between a round and the view of one question type.
 * @typedef {object} InteractionView
 * @property {HTMLElement} element
 * @property {HTMLElement} [initialFocus]         instead of the heading
 * @property {(event: KeyboardEvent) => void} [onKey]
 * @property {(result: Result) => void} reveal    locks the view and marks the solution
 *
 * @typedef {(answer: Answer) => void} OnAnswer   called once per question
 */
export {};
