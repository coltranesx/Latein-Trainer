/** @import { TranslationQuestion } from '../../core/types.js' */
/** @import { TranslationEvent, TranslationState } from '../../core/translation.js' */
/** @import { InteractionView, OnAnswer } from './interaction.js' */
import { placedCards, reduceTranslation, startTranslation } from '../../core/translation.js';
import { t } from '../../texts.js';
import { button } from '../components/buttons.js';
import { note } from '../components/page.js';
import { el } from '../dom.js';

/** @typedef {(event: TranslationEvent) => void} Send */

/** @param {TranslationState} state */
function instruction({ step, question, firstError }) {
  if (firstError !== null) return t('secondTry', { position: firstError + 1 });
  if (step === 'predicate') return t('stepPredicate');
  if (step === 'subject') return t('stepSubject');
  const hint = question.subject.length === 0 ? `${t('subjectInVerb')} ` : '';
  return hint + t('stepBuild');
}

/**
 * Help after a wrong tap or a wrong first attempt; the instruction stays visible above it.
 * @param {TranslationState} state
 */
function hintFor({ step, wrongTokens, firstError, question }) {
  if (firstError !== null) return question.hint;
  if (wrongTokens.length === 0) return '';
  return t(step === 'predicate' ? 'notPredicate' : 'notSubject');
}

/** Role label under a token once its step is solved. @param {TranslationState} state @param {number} index */
function roleOf({ step, question }, index) {
  if (step !== 'predicate' && question.predicate.includes(index)) return t('predicateLabel');
  const isSubjectSolved = step === 'build' || step === 'done';
  return isSubjectSolved && question.subject.includes(index) ? t('subjectLabel') : null;
}

const TOKEN_CLASS = {
  open: 'token',
  solved: 'token token--solved',
  wrong: 'token token--wrong',
};
const CARD_CLASS = { normal: 'word-card', check: 'word-card word-card--check' };

/** @param {boolean} isSolved @param {boolean} isWrong */
function tokenState(isSolved, isWrong) {
  if (isWrong) return 'wrong';
  return isSolved ? 'solved' : 'open';
}

/** @param {TranslationState} state @param {Send} send */
function sentence(state, send) {
  const isActive = state.step === 'predicate' || state.step === 'subject';
  const tokens = state.question.tokens.map((token, index) => {
    const role = roleOf(state, index);
    const isWrong = state.wrongTokens.includes(index);
    return el(
      'button',
      {
        class: TOKEN_CLASS[tokenState(role !== null, isWrong)],
        attrs: { type: 'button', disabled: !isActive || isWrong },
        on: { click: () => send({ type: 'token', index }) },
      },
      [
        el('span', { text: token, lang: 'la' }),
        role && el('span', { class: 'token__role', text: role }),
        isWrong && el('span', { class: 'visually-hidden', text: t('notThisToken') }),
      ],
    );
  });
  return el('div', { class: 'sentence' }, tokens);
}

/** @param {TranslationState} state @param {Send} send */
function cardTable(state, send) {
  const { question, placed, firstError } = state;
  const isOpen = state.step === 'build';
  const card = (/** @type {number} */ index, /** @type {keyof typeof CARD_CLASS} */ look) =>
    el('button', {
      class: CARD_CLASS[look],
      text: question.cards[index],
      attrs: { type: 'button', disabled: !isOpen },
      on: { click: () => send({ type: 'card', index }) },
    });
  const answer = placed.map((index, position) =>
    card(index, firstError !== null && position >= firstError ? 'check' : 'normal'),
  );
  const rest = question.cards.flatMap((_, index) =>
    placed.includes(index) ? [] : [card(index, 'normal')],
  );
  const isEmpty = placed.length === 0;
  return el('div', { class: 'stack' }, [
    el('div', { class: 'answer-row', attrs: { role: 'group', 'aria-label': t('yourAnswer') } }, [
      ...answer,
      isEmpty && el('span', { class: 'muted', text: t('emptyAnswer') }),
    ]),
    isOpen &&
      el(
        'div',
        { class: 'card-row', attrs: { role: 'group', 'aria-label': t('availableCards') } },
        rest,
      ),
    isOpen &&
      el('div', { class: 'row' }, [
        button(t('undo'), () => send({ type: 'undo' }), {
          variant: 'text',
          disabled: isEmpty,
        }),
        button(t('check'), () => send({ type: 'check' }), { disabled: isEmpty }),
      ]),
  ]);
}

/**
 * @param {TranslationQuestion} question
 * @param {OnAnswer} onAnswer
 * @returns {InteractionView}
 */
export function translationView(question, onAnswer) {
  let state = startTranslation(question);
  const element = el('div', { class: 'stack' });
  const task = el('p', { class: 'instruction' });
  const hint = note('');
  const status = el('div', { class: 'instructions', attrs: { role: 'status' } }, [task, hint]);
  const board = el('div', { class: 'stack' });
  element.append(status, board);

  /** Re-rendering replaces the buttons, so the focus is moved to the same position. */
  function render() {
    const focusables = [...board.querySelectorAll('button')];
    const position = focusables.findIndex((item) => item === document.activeElement);
    const isBuilding = state.step === 'build' || state.step === 'done';
    task.textContent = state.step === 'done' ? '' : instruction(state);
    hint.textContent = state.step === 'done' ? '' : hintFor(state);
    board.replaceChildren(sentence(state, send), ...(isBuilding ? [cardTable(state, send)] : []));
    if (position < 0) return;
    const enabled = [...board.querySelectorAll('button')].filter((item) => !item.disabled);
    enabled[Math.min(position, enabled.length - 1)]?.focus();
  }

  /** @type {Send} */
  function send(event) {
    state = reduceTranslation(state, event);
    render();
    if (state.outcome) {
      onAnswer({ outcome: state.outcome, given: placedCards(state).join(' ') });
    }
  }

  render();
  return {
    element,
    onKey(event) {
      if (event.key === 'Backspace') send({ type: 'undo' });
    },
    reveal() {
      for (const item of element.querySelectorAll('button')) item.disabled = true;
      status.hidden = true;
    },
  };
}
