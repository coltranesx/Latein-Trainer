/** @import { Outcome, Question, Result } from '../core/types.js' */
/** @import { Content } from '../modes/content.js' */
/** @import { InteractionView, OnAnswer } from './interactions/interaction.js' */
import { OUTCOME_TEXT, resolveText, t } from '../texts.js';
import { note } from './components/page.js';
import { details } from './components/surfaces.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { QUESTION_TITLE_ID } from './ids.js';
import { choiceView } from './interactions/choice-view.js';
import { recallView } from './interactions/recall-view.js';
import { translationView } from './interactions/translation-view.js';
import { typedView } from './interactions/typed-view.js';
import { paradigmTables } from './paradigm-table.js';

/** @param {Question} question @param {OnAnswer} onAnswer @returns {InteractionView} */
export function interactionFor(question, onAnswer) {
  switch (question.kind) {
    case 'choice':
      return choiceView(question, onAnswer);
    case 'recall':
      return recallView(question, onAnswer);
    case 'typed':
      return typedView(question, onAnswer);
    case 'translation':
      return translationView(question, onAnswer);
  }
}

/** A sentence is shown word by word below the heading, so the heading keeps it for screen readers only. */
/** @type {Record<Question['kind'], string>} */
const WORD_CLASS = {
  choice: 'question__word',
  recall: 'question__word',
  typed: 'question__word',
  translation: 'visually-hidden',
};

/**
 * The heading contains the Latin text, because screen readers announce only the heading.
 * @param {Question} question
 * @param {{ isTurkishShown: boolean }} options
 */
export function questionHead(question, { isTurkishShown }) {
  const { gloss, info, word, kind } = question;
  return el('div', { class: 'question' }, [
    el('h1', { class: 'question__title', attrs: { tabindex: -1, id: QUESTION_TITLE_ID } }, [
      el('span', { text: resolveText(question.prompt) }),
      word !== '' &&
        el('span', {
          class: WORD_CLASS[kind],
          text: word,
          lang: 'la',
        }),
    ]),
    info && note(info, { lang: 'la' }),
    gloss && note(gloss.de),
    isTurkishShown && gloss?.tr && note(gloss.tr, { lang: 'tr' }),
  ]);
}

/** @type {Record<Outcome, string>} */
const FEEDBACK_CLASS = {
  correct: 'feedback feedback--correct',
  partial: 'feedback feedback--partial',
  wrong: 'feedback feedback--wrong',
  unknown: 'feedback feedback--unknown',
  timeout: 'feedback feedback--timeout',
  passed: 'feedback',
};

/** @param {Result} result */
export function feedbackView({ question, outcome, notes = [] }) {
  return el('div', { class: FEEDBACK_CLASS[outcome] }, [
    el('p', { class: 'feedback__title' }, [icon(outcome), t(OUTCOME_TEXT[outcome])]),
    ...[...notes, ...question.explanation].map((ref) => el('p', { text: resolveText(ref) })),
  ]);
}

/**
 * Forms of the asked word, or null for words without a table.
 * @param {Question} question
 * @param {Content} content
 */
export function tableView(question, content) {
  const found = question.entryId ? content.findParadigm(question.entryId) : null;
  if (!found) return null;
  return details(t('showTable'), [paradigmTables(found.topic, found.paradigm)]);
}
