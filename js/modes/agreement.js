/** @import { ChoiceQuestion, Option, Paradigm, TextRef, Topic } from '../core/types.js' */
/** @import { ChoiceContext, FormTask } from './forms.js' */
import { buildChoices } from '../core/choices.js';
import { withoutLengthMarks } from '../core/length-marks.js';
import { describeSlots, slotsByForm } from '../core/paradigm.js';
import { pick, shuffle } from '../core/random.js';
import { isAccepted, requireForm } from './forms.js';
import { glossOf } from './gloss.js';

/** @typedef {ChoiceContext & { nounTopic: Topic, nouns: readonly Paradigm[] }} AgreementContext */

/** "gen-sg" of a masculine noun asks for the adjective slot "gen-sg-m". @param {string} slotId @param {Paradigm} noun */
const adjectiveSlot = (slotId, noun) => `${slotId}-${noun.entry.genus}`;

/**
 * One line per case the noun form can be.
 * @param {Topic} nounTopic
 * @param {Paradigm} noun
 * @param {Paradigm} adjective
 * @param {readonly string[]} slotIds
 * @returns {TextRef[]}
 */
function explainFits(nounTopic, noun, adjective, slotIds) {
  /** @type {Map<string, string[]>} */
  const byPair = new Map();
  for (const id of slotIds) {
    const pair = `${requireForm(noun, id)} ${requireForm(adjective, adjectiveSlot(id, noun))}`;
    byPair.set(pair, [...(byPair.get(pair) ?? []), id]);
  }
  return [...byPair].map(([pair, ids]) => ({
    key: 'explainAgreement',
    params: { pair, slots: describeSlots(nounTopic.slots, ids), genus: String(noun.entry.genus) },
  }));
}

/**
 * "Which form of ingens fits carmine?" The case is not given. A noun form can have several cases
 * ("domini"); all fitting forms count as correct, but only one of them is offered.
 * @param {FormTask} task  target: slot of the noun
 * @param {AgreementContext} context
 * @returns {ChoiceQuestion}
 */
export function createAgreementQuestion(task, { nounTopic, nouns, random, timeLimitMs }) {
  const { itemId, topic, paradigm: adjective, target } = task;
  const noun = pick(
    nouns.filter(({ forms }) => forms.has(target)),
    random,
  );
  const nounForm = withoutLengthMarks(requireForm(noun, target));
  const nounSlots = slotsByForm(noun).get(nounForm) ?? [target];
  // Includes cases in which the noun form is only a variant: hostis for hostēs.
  const possibleSlots = [...noun.forms.keys()].filter((id) => isAccepted(noun, id, nounForm));
  const fits = (/** @type {string} */ form) =>
    possibleSlots.some((id) => isAccepted(adjective, adjectiveSlot(id, noun), form));
  const byForm = slotsByForm(adjective);
  /** @param {string} form @returns {Option} */
  const toOption = (form) => {
    const actual = describeSlots(topic.slots, byForm.get(form) ?? [], 'long');
    const note = { key: 'noteNoAgreement', params: { form, actual, noun: nounForm } };
    return { id: form, label: form, latin: true, note: fits(form) ? undefined : note };
  };
  const { entry } = adjective;
  return {
    kind: 'choice',
    id: `agreement:${entry.id}:${noun.entry.id}:${nounForm}`,
    itemId,
    entryId: entry.id,
    prompt: { key: 'promptAgreement', params: { word: entry.wort } },
    word: nounForm,
    info: `${noun.entry.wort}, ${noun.entry.info}`,
    gloss: glossOf(noun.entry),
    explanation: explainFits(nounTopic, noun, adjective, nounSlots),
    timeLimitMs,
    ...buildChoices({
      correct: toOption(withoutLengthMarks(requireForm(adjective, adjectiveSlot(target, noun)))),
      candidates: shuffle([...byForm.keys()], random).map(toOption),
      isAlsoCorrect: ({ id }) => fits(id),
      random,
    }),
  };
}
