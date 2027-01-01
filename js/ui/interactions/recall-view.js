/** @import { RecallQuestion } from '../../core/types.js' */
/** @import { InteractionView, OnAnswer } from './interaction.js' */
import { t } from '../../texts.js';
import { button } from '../components/buttons.js';
import { note } from '../components/page.js';
import { el } from '../dom.js';

/**
 * Think first, then look at the answer and judge yourself.
 * @param {RecallQuestion} question
 * @param {OnAnswer} onAnswer
 * @returns {InteractionView}
 */
export function recallView(question, onAnswer) {
  const answer = el('p', { class: 'recall__answer', text: question.answer });
  answer.tabIndex = -1;
  const choices = [
    button(t('recallUnknown'), () => onAnswer({ outcome: 'unknown', given: null }), {
      variant: 'secondary',
    }),
    button(t('recallKnown'), () => onAnswer({ outcome: 'correct', given: null })),
  ];
  const judgement = el('div', { class: 'stack' }, [
    note(t('recallRule')),
    el('div', { class: 'row' }, choices),
  ]);
  const solution = el('div', { class: 'stack recall', attrs: { hidden: true } }, [
    answer,
    judgement,
  ]);
  const hint = note(t('recallHint'));
  const show = button(t('recallShow'), () => {
    prompt.replaceChildren();
    solution.hidden = false;
    answer.focus();
  });
  const prompt = el('div', { class: 'stack recall' }, [hint, show]);

  return {
    element: el('div', {}, [prompt, solution]),
    onKey(event) {
      if (solution.hidden) return;
      choices[Number(event.key) - 1]?.click();
    },
    reveal() {
      prompt.replaceChildren();
      solution.hidden = false;
      judgement.hidden = true;
    },
  };
}
