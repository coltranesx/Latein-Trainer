/** @import { ChoiceQuestion } from '../../core/types.js' */
/** @import { InteractionView, OnAnswer } from './interaction.js' */
import { t } from '../../texts.js';
import { el } from '../dom.js';
import { icon } from '../icons.js';

const STATE_CLASS = { correct: 'option--correct', wrong: 'option--wrong' };

/**
 * @param {ChoiceQuestion} question
 * @param {OnAnswer} onAnswer
 * @returns {InteractionView}
 */
export function choiceView(question, onAnswer) {
  const buttons = question.options.map((option, index) => {
    const isCorrect = option.id === question.correctId;
    const choose = () =>
      onAnswer({
        outcome: isCorrect ? 'correct' : 'wrong',
        given: option.label,
        notes: !isCorrect && option.note ? [option.note] : [],
      });
    const number = el('span', { text: String(index + 1) });
    number.setAttribute('aria-hidden', 'true');
    return el('button', { class: 'option', attrs: { type: 'button' }, on: { click: choose } }, [
      number,
      el('span', {
        class: 'option__label',
        text: option.label,
        lang: option.latin ? 'la' : undefined,
      }),
    ]);
  });

  return {
    element: el('div', { class: 'options' }, buttons),
    onKey(event) {
      const index = Number(event.key) - 1;
      if (Number.isInteger(index)) buttons[index]?.click();
    },
    reveal({ given }) {
      question.options.forEach((option, index) => {
        const element = buttons[index];
        element.disabled = true;
        const isCorrect = option.id === question.correctId;
        if (!isCorrect && option.label !== given) return;
        const state = isCorrect ? 'correct' : 'wrong';
        element.classList.add(STATE_CLASS[state]);
        element.append(icon(state), el('span', { class: 'visually-hidden', text: t(state) }));
      });
    },
  };
}
