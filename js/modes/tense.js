/** @import { ChoiceQuestion } from '../core/types.js' */
/** @import { ChoiceContext, FormTask } from './forms.js' */
import { buildChoices } from '../core/choices.js';
import { uniqueWithoutLengthMarks, withoutLengthMarks } from '../core/length-marks.js';
import { shuffle } from '../core/random.js';
import { formOption, isAccepted, requireForm, slotOf } from './forms.js';
import { glossOf } from './gloss.js';

/**
 * "Put laudat into the imperfect." Person and number stay the same.
 * @param {FormTask} from  the verb in the tense that is shown
 * @param {FormTask} to    the same verb and slot in the wanted tense
 * @param {ChoiceContext} context
 * @returns {ChoiceQuestion}
 */
export function createTenseQuestion(from, to, { random, timeLimitMs }) {
  const { topic, paradigm, target, itemId } = to;
  const shown = withoutLengthMarks(requireForm(from.paradigm, target));
  const form = requireForm(paradigm, target);
  const toOption = formOption(topic, paradigm, target);
  const isShown = (/** @type {string} */ other) => withoutLengthMarks(other) === shown;
  const traps = shuffle(paradigm.traps.get(target) ?? [], random).filter((trap) => !isShown(trap));
  const others = shuffle([...paradigm.forms.values()], random);
  const { entry } = paradigm;
  return {
    kind: 'choice',
    id: `form-tense:${entry.id}:${target}`,
    itemId,
    entryId: entry.id,
    prompt: { key: 'promptTense', params: { tense: String(topic.tempus) } },
    word: shown,
    info: entry.wort,
    gloss: glossOf(entry),
    explanation: [
      { key: 'explainTense', params: { shown, form, slot: slotOf(topic, target).base } },
      { key: 'rule', params: { text: paradigm.pattern.merksatz } },
    ],
    timeLimitMs,
    ...buildChoices({
      correct: toOption(form),
      candidates: uniqueWithoutLengthMarks([...traps.slice(0, 1), ...others]).map(toOption),
      isAlsoCorrect: ({ id }) => isAccepted(paradigm, target, id) || isShown(id),
      random,
    }),
  };
}
