/** @import { TypedQuestion } from '../../core/types.js' */
/** @import { InteractionView, OnAnswer } from './interaction.js' */
import { judgeTyped } from '../../core/typed-answer.js';
import { t } from '../../texts.js';
import { submitButton } from '../components/buttons.js';
import { note } from '../components/page.js';
import { el } from '../dom.js';
import { QUESTION_TITLE_ID } from '../ids.js';

const INPUT_CLASS = { correct: 'typed__input--correct', wrong: 'typed__input--wrong' };

/**
 * Text field for a Latin form. A slip in the stem may be corrected once.
 * @param {TypedQuestion} question
 * @param {OnAnswer} onAnswer
 * @returns {InteractionView}
 */
export function typedView(question, onAnswer) {
  let hasSlipped = false;
  const input = el('input', {
    class: 'typed__input',
    lang: 'la',
    attrs: {
      type: 'text',
      'aria-labelledby': QUESTION_TITLE_ID,
      autocomplete: 'off',
      autocapitalize: 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      enterkeyhint: 'done',
    },
  });
  const message = el('p', { class: 'instruction', attrs: { role: 'status' } });

  function submit() {
    const given = input.value.trim();
    const { verdict, note: reason } = judgeTyped(question, given);
    switch (verdict) {
      case 'empty':
        input.focus();
        return;
      case 'correct':
        onAnswer({ outcome: hasSlipped ? 'partial' : 'correct', given });
        return;
      case 'slip':
        if (hasSlipped) break;
        hasSlipped = true;
        message.textContent = t('typedSlip');
        input.focus();
        return;
      case 'wrong':
        break;
    }
    onAnswer({ outcome: 'wrong', given, notes: reason ? [reason] : [] });
  }

  const check = submitButton(t('check'));
  const element = el(
    'form',
    {
      class: 'stack',
      on: {
        submit: (event) => {
          event.preventDefault();
          submit();
        },
      },
    },
    [input, note(t('typedHint')), message, check],
  );

  return {
    element,
    initialFocus: input,
    reveal({ outcome }) {
      input.disabled = true;
      check.hidden = true;
      message.hidden = true;
      if (outcome !== 'passed') {
        input.classList.add(outcome === 'wrong' ? INPUT_CLASS.wrong : INPUT_CLASS.correct);
      }
    },
  };
}
