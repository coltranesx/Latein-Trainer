/** @import { Paradigm, Slot, Topic } from '../core/types.js' */
import { t } from '../texts.js';
import { table } from './components/table.js';
import { el } from './dom.js';

/** Slot ids read "row-number" or "row-number-gender", e.g. "gen-pl" or "gen-pl-f". @param {Slot} slot */
const position = (slot) => {
  const [row, number, genus] = slot.id.split('-');
  return { row, number, genus, rowLabel: slot.base.replace(/ (Sg|Pl)\.$/, '') };
};

/**
 * @param {Paradigm} paradigm
 * @param {{ caption: string, columns: { label: string, suffix: string }[], rows: Map<string, string> }} layout
 */
function formTable(paradigm, { caption, columns, rows }) {
  const cell = (/** @type {string | undefined} */ form) =>
    form === undefined ? { text: '-', label: t('noForm') } : { text: form, lang: 'la' };
  return table({
    caption,
    columns: [null, ...columns.map(({ label }) => label)],
    rows: [...rows].map(([row, label]) => ({
      head: { text: label },
      cells: columns.map(({ suffix }) => cell(paradigm.forms.get(`${row}-${suffix}`))),
    })),
  });
}

/**
 * Nouns and verbs: one table with singular and plural. Adjectives and pronouns: one table per
 * number with m / f / n, so that it fits on a phone.
 * @param {Topic} topic
 * @param {Paradigm} paradigm
 */
export function paradigmTables(topic, paradigm) {
  const positions = topic.slots.map(position);
  const rows = new Map(positions.map(({ row, rowLabel }) => [row, rowLabel]));
  const genders = [...new Set(positions.flatMap(({ genus }) => (genus ? [genus] : [])))];
  const numbers = [
    { label: t('singular'), suffix: 'sg' },
    { label: t('plural'), suffix: 'pl' },
  ];
  const caption = t('formOf', { word: paradigm.entry.wort });
  const tables =
    genders.length === 0
      ? [formTable(paradigm, { caption, columns: numbers, rows })]
      : numbers.map(({ label, suffix }) =>
          formTable(paradigm, {
            caption: `${paradigm.entry.wort}: ${label}`,
            columns: genders.map((genus) => ({ label: genus, suffix: `${suffix}-${genus}` })),
            rows,
          }),
        );
  return el('div', { class: 'tables' }, tables);
}
