/** @import { RoundState } from '../core/round.js' */
/** @import { Result } from '../core/types.js' */
/** @import { StatName } from './components/status.js' */
import { summarize } from '../core/round.js';
import { OUTCOME_TEXT, resolveText, t } from '../texts.js';
import { button } from './components/buttons.js';
import { note, page } from './components/page.js';
import { stats } from './components/status.js';
import { panel } from './components/surfaces.js';
import { el } from './dom.js';
import { icon } from './icons.js';

const GOOD_ACCURACY = 0.5;

/** @param {Result} result */
function mistakeItem({ question, outcome, given, notes = [] }) {
  return el('li', { class: 'mistake' }, [
    el('p', { class: 'mistake__head' }, [
      icon(outcome),
      question.word && el('strong', { text: question.word, lang: 'la' }),
      el('span', { class: 'muted', text: t(OUTCOME_TEXT[outcome]) }),
    ]),
    note(resolveText(question.prompt)),
    given !== null && el('p', { text: t('givenAnswer', { answer: given }) }),
    ...[...notes, ...question.explanation].map((ref) => el('p', { text: resolveText(ref) })),
  ]);
}

/** @param {number} accuracy @param {boolean} isCelebration */
function praise(accuracy, isCelebration) {
  if (isCelebration) return t('praiseTop');
  return t(accuracy >= GOOD_ACCURACY ? 'praiseGood' : 'praiseKeepGoing');
}

/**
 * @param {RoundState} state
 * @param {{ onRepeat: () => void, onNewRound: () => void, onLeave: () => void }} actions
 */
export function resultView(state, { onRepeat, onNewRound, onLeave }) {
  const { correct, partial, wrong, passed, accuracy, isCelebration, mistakes } = summarize(state);
  const hasMistakes = mistakes.length > 0;
  /** @type {[StatName, number][]} */
  const figures = [
    ['correct', correct],
    ...(partial > 0 ? [/** @type {[StatName, number]} */ (['partial', partial])] : []),
    ['notKnown', wrong],
    ['passed', passed],
  ];
  const summary = [
    el('p', { class: 'praise', text: praise(accuracy, isCelebration) }),
    state.scored &&
      el('p', { class: 'final-score' }, [
        el('strong', { text: String(state.score) }),
        ` ${t('points')}`,
      ]),
    el('p', { text: t('accuracy', { percent: Math.round(accuracy * 100) }) }),
    stats(figures.map(([name, value]) => ({ name, label: t(name), value }))),
  ];
  return page(t('result'), [
    panel(summary, { tag: 'div', isCentered: true }),
    el('div', { class: 'row' }, [
      hasMistakes && button(t('repeatMistakes'), onRepeat),
      button(t('newRound'), onNewRound, { variant: hasMistakes ? 'secondary' : 'primary' }),
      button(t('back'), onLeave, { variant: 'text' }),
    ]),
    panel([
      el('h2', { text: hasMistakes ? t('mistakes') : t('noMistakes') }),
      hasMistakes && el('ul', { class: 'mistakes' }, mistakes.map(mistakeItem)),
    ]),
  ]);
}
