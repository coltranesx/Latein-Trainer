/** @import { Entry, Paradigm, Slot, Topic } from './types.js' */
import { withoutLengthMarks } from './length-marks.js';

/**
 * Inflects one dictionary entry with the endings of its pattern.
 * @param {Topic} topic
 * @param {Entry} entry
 * @returns {Paradigm}
 */
function inflect(topic, entry) {
  const pattern = topic.muster[entry.muster];
  if (!pattern) throw new Error(`Unknown pattern "${entry.muster}" for "${entry.wort}"`);
  const missing = new Set(entry.fehlend);
  /** @type {Paradigm} */
  const paradigm = {
    entry,
    pattern,
    forms: new Map(),
    accepted: new Map(),
    traps: new Map(),
  };
  const attach = (/** @type {string} */ ending) => entry.stamm + ending;
  const variantsOf = (/** @type {string} */ id) =>
    [...(pattern.nebenformen?.[id] ?? []), ...(entry.nebenformen?.[id] ?? [])].map(attach);
  for (const { id } of topic.slots) {
    if (missing.has(id)) continue;
    const form = entry.formen?.[id] ?? attach(pattern.endungen[id]);
    const accepted = new Set([form, ...variantsOf(id)].map(withoutLengthMarks));
    const traps = [...(pattern.fallen?.[id] ?? []).map(attach), ...(entry.fallen?.[id] ?? [])];
    paradigm.forms.set(id, form);
    paradigm.accepted.set(id, accepted);
    paradigm.traps.set(
      id,
      traps.filter((trap) => !accepted.has(withoutLengthMarks(trap))),
    );
  }
  return paradigm;
}

/** @param {Topic} topic @returns {Paradigm[]} */
export function buildParadigms(topic) {
  return topic.eintraege.map((entry) => inflect(topic, entry));
}

/**
 * Groups the slots of a paradigm by the form as printed in texts, without length marks:
 * "amica" -> nom-sg, abl-sg.
 * @param {Paradigm} paradigm
 * @returns {Map<string, string[]>}
 */
export function slotsByForm(paradigm) {
  /** @type {Map<string, string[]>} */
  const groups = new Map();
  for (const [slotId, marked] of paradigm.forms) {
    const form = withoutLengthMarks(marked);
    groups.set(form, [...(groups.get(form) ?? []), slotId]);
  }
  return groups;
}

/**
 * Label for a set of slots. Genders that share a case are joined: "Dat. Pl. m/f/n", or in the
 * long style "Dativ Plural m/f/n".
 * @param {readonly Slot[]} slots  all slots of the topic, in display order
 * @param {readonly string[]} ids
 * @param {'short' | 'long'} [style]
 */
export function describeSlots(slots, ids, style = 'short') {
  /** @type {Map<string, string[]>} */
  const gendersByBase = new Map();
  for (const slot of slots) {
    if (!ids.includes(slot.id)) continue;
    const label = style === 'short' ? slot.base : slot.name;
    const genders = gendersByBase.get(label) ?? [];
    gendersByBase.set(label, slot.genus ? [...genders, slot.genus] : genders);
  }
  return [...gendersByBase]
    .map(([base, genders]) => (genders.length ? `${base} ${genders.join('/')}` : base))
    .join(style === 'short' ? ' · ' : ' oder ');
}
