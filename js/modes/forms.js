/** @import { ChoiceQuestion, Paradigm, Random, TextRef, Topic, TypedQuestion } from '../core/types.js' */
import { buildChoices } from '../core/choices.js';
import { uniqueWithoutLengthMarks, withoutLengthMarks } from '../core/length-marks.js';
import { describeSlots, slotsByForm } from '../core/paradigm.js';
import { shuffle } from '../core/random.js';
import { glossOf } from './gloss.js';

/**
 * One thing to ask: what (target) about which word (paradigm).
 * @typedef {{ itemId: string, topic: Topic, paradigm: Paradigm, target: string }} FormTask
 * @typedef {{ random: Random, timeLimitMs: number | null }} ChoiceContext
 */

/** @param {Topic} topic @param {string} slotId */
export function slotOf(topic, slotId) {
  const slot = topic.slots.find(({ id }) => id === slotId);
  if (!slot) throw new Error(`Unknown slot "${slotId}" in topic "${topic.id}"`);
  return slot;
}

/** @param {Topic} topic @param {string} slotId */
const fullSlotName = (topic, slotId) => describeSlots(topic.slots, [slotId], 'long');

/** @param {Paradigm} paradigm @param {readonly string[]} slotIds @returns {TextRef[]} */
function rulesFor({ pattern }, slotIds) {
  const rules = new Set(slotIds.map((id) => pattern.hinweise?.[id]).filter((rule) => rule));
  return [...rules].map((rule) => ({ key: 'rule', params: { text: String(rule) } }));
}

/** @param {FormTask} task */
const sharedFields = ({ itemId, paradigm: { entry } }) => ({
  itemId,
  entryId: entry.id,
  info: entry.info,
  gloss: glossOf(entry),
});

/** @param {Paradigm} paradigm @param {string} slotId */
export function requireForm(paradigm, slotId) {
  const form = paradigm.forms.get(slotId);
  if (form === undefined) throw new Error(`"${paradigm.entry.wort}" has no form for "${slotId}"`);
  return form;
}

/** Forms that differ only in length marks count as equal. @param {Paradigm} paradigm @param {string} slotId @param {string} form */
export const isAccepted = (paradigm, slotId, form) =>
  paradigm.accepted.get(slotId)?.has(withoutLengthMarks(form)) ?? false;

/**
 * Says what a wrong form really is. A trap is only called "not in the table", because some
 * traps exist in another tense or mood.
 * @param {Topic} topic
 * @param {Paradigm} paradigm
 * @param {string} target
 * @param {string} form
 * @returns {TextRef}
 */
function noteOnForm(topic, paradigm, target, form) {
  const ids = [...paradigm.forms.keys()].filter((id) => isAccepted(paradigm, id, form));
  if (ids.length === 0) {
    return { key: 'noteNoForm', params: { form, word: paradigm.entry.wort } };
  }
  const actual = describeSlots(topic.slots, ids, 'long');
  return { key: 'noteOtherForm', params: { form, actual, wanted: fullSlotName(topic, target) } };
}

/** @param {Topic} topic @param {Paradigm} paradigm @param {string} target */
export const formOption = (topic, paradigm, target) => (/** @type {string} */ form) => ({
  id: form,
  label: form,
  latin: true,
  note: isAccepted(paradigm, target, form) ? undefined : noteOnForm(topic, paradigm, target, form),
});

/** The dictionary form is shown anyway, so it is no exercise. @param {Paradigm} paradigm @param {Topic} topic */
export function buildTargets({ forms }, { basis }) {
  return [...forms.keys()].filter((id) => forms.get(id) !== forms.get(basis));
}

/** @param {Paradigm} paradigm @param {Topic} topic */
export function identifyTargets({ forms }, { basis }) {
  const base = withoutLengthMarks(forms.get(basis) ?? '');
  return [...forms].filter(([, form]) => withoutLengthMarks(form) !== base).map(([id]) => id);
}

/** Prompt, word and explanation are the same with and without options. @param {FormTask} task */
function buildFields(task) {
  const { topic, paradigm, target } = task;
  const form = requireForm(paradigm, target);
  const slot = fullSlotName(topic, target);
  const word = paradigm.entry.wort;
  return {
    ...sharedFields(task),
    id: `form-build:${paradigm.entry.id}:${target}`,
    prompt: { key: 'promptBuild', params: { slot } },
    word,
    explanation: [
      { key: 'explainForm', params: { form, slot, word } },
      ...rulesFor(paradigm, [target]),
    ],
  };
}

/**
 * "Form the genitive plural of rex."
 * @param {FormTask} task
 * @param {ChoiceContext} context
 * @returns {ChoiceQuestion}
 */
export function createBuildQuestion(task, { random, timeLimitMs }) {
  const { topic, paradigm, target } = task;
  const toOption = formOption(topic, paradigm, target);
  const traps = shuffle(paradigm.traps.get(target) ?? [], random).slice(0, 1);
  const others = shuffle([...paradigm.forms.values()], random);
  return {
    ...buildFields(task),
    kind: 'choice',
    timeLimitMs,
    ...buildChoices({
      correct: toOption(requireForm(paradigm, target)),
      candidates: uniqueWithoutLengthMarks([...traps, ...others]).map(toOption),
      isAlsoCorrect: ({ id }) => isAccepted(paradigm, target, id),
      random,
    }),
  };
}

/**
 * The same task without options.
 * @param {FormTask} task
 * @returns {TypedQuestion}
 */
export function createTypedQuestion(task) {
  const { topic, paradigm, target } = task;
  const form = withoutLengthMarks(requireForm(paradigm, target));
  const stem = withoutLengthMarks(paradigm.entry.stamm);
  const known = [...paradigm.forms.values(), ...(paradigm.traps.get(target) ?? [])];
  const wrong = known.filter((other) => !isAccepted(paradigm, target, other));
  return {
    ...buildFields(task),
    kind: 'typed',
    stem,
    ending: form.startsWith(stem) ? form.slice(stem.length) : '',
    accepted: [...(paradigm.accepted.get(target) ?? [])],
    notes: Object.fromEntries(
      wrong.map((other) => [withoutLengthMarks(other), noteOnForm(topic, paradigm, target, other)]),
    ),
    timeLimitMs: null,
  };
}

/**
 * One line per length-marked spelling: "amīca: Nom. Sg.", "amīcā: Abl. Sg."
 * @param {Topic} topic
 * @param {Paradigm} paradigm
 * @param {readonly string[]} slotIds
 * @returns {TextRef[]}
 */
function explainSpellings(topic, paradigm, slotIds) {
  const spellings = new Set(slotIds.map((id) => requireForm(paradigm, id)));
  return [...spellings].map((form) => {
    const ids = slotIds.filter((id) => paradigm.forms.get(id) === form);
    return { key: 'explainIdentify', params: { form, slots: describeSlots(topic.slots, ids) } };
  });
}

/**
 * "Which form is regum?" The form is shown without length marks, as in texts, so "amica" is
 * nominative and ablative. Wrong options describe other forms of the same word and never
 * contain a case for which the shown form is accepted.
 * @param {FormTask} task
 * @param {ChoiceContext} context
 * @returns {ChoiceQuestion}
 */
export function createIdentifyQuestion(task, { random, timeLimitMs }) {
  const { topic, paradigm, target } = task;
  const groups = slotsByForm(paradigm);
  const form = withoutLengthMarks(requireForm(paradigm, target));
  const correctSlots = groups.get(form) ?? [target];
  const toOption = (/** @type {string[]} */ ids) => ({
    id: ids.join('+'),
    label: describeSlots(topic.slots, ids),
  });
  const candidates = [...groups].map(([otherForm, ids]) => {
    const option = toOption(ids);
    const params = { slots: option.label, form: otherForm };
    return { ...option, note: { key: 'noteOtherSlot', params } };
  });
  return {
    ...sharedFields(task),
    kind: 'choice',
    id: `form-identify:${paradigm.entry.id}:${form}`,
    prompt: { key: 'promptIdentify', params: { word: paradigm.entry.wort } },
    word: form,
    explanation: [
      ...explainSpellings(topic, paradigm, correctSlots),
      ...rulesFor(paradigm, correctSlots),
    ],
    timeLimitMs,
    ...buildChoices({
      correct: toOption(correctSlots),
      candidates: shuffle(candidates, random),
      isAlsoCorrect: ({ id }) => id.split('+').some((slotId) => isAccepted(paradigm, slotId, form)),
      random,
    }),
  };
}

/**
 * "Which declension does this noun belong to?"
 * @param {FormTask} task
 * @param {ChoiceContext} context
 * @returns {ChoiceQuestion}
 */
export function createClassQuestion(task, { random, timeLimitMs }) {
  const { entry, pattern } = task.paradigm;
  const titles = [...new Set(Object.values(task.topic.muster).map(({ titel }) => titel))];
  const toOption = (/** @type {string} */ titel) => ({ id: titel, label: titel });
  return {
    ...sharedFields(task),
    kind: 'choice',
    id: `form-class:${entry.id}`,
    prompt: { key: 'promptClass' },
    word: entry.wort,
    explanation: [
      { key: 'explainClass', params: { word: entry.wort, title: pattern.titel } },
      { key: 'rule', params: { text: pattern.merksatz } },
    ],
    timeLimitMs,
    ...buildChoices({
      correct: toOption(pattern.titel),
      candidates: shuffle(titles.map(toOption), random),
      isAlsoCorrect: () => false,
      random,
    }),
  };
}
