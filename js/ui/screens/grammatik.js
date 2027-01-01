/** @import { GrammarSection, Overview, Paradigm } from '../../core/types.js' */
/** @import { Content } from '../../modes/content.js' */
/** @import { ScreenContext, Screen } from '../screen.js' */
import { t } from '../../texts.js';
import { linkButton } from '../components/buttons.js';
import { note, page } from '../components/page.js';
import { details, panel } from '../components/surfaces.js';
import { table } from '../components/table.js';
import { el } from '../dom.js';
import { paradigmTables } from '../paradigm-table.js';
import { sessionHash, toHash } from '../routes.js';

/**
 * The first entry of each pattern serves as its example table.
 * @param {Content} content
 * @param {GrammarSection} section
 */
function exampleTables(content, { thema, muster }) {
  if (!thema) return null;
  const topic = content.topic(thema);
  /** @type {Map<string, Paradigm>} */
  const byPattern = new Map();
  for (const paradigm of content.paradigms(thema, muster)) {
    if (!byPattern.has(paradigm.entry.muster)) byPattern.set(paradigm.entry.muster, paradigm);
  }
  const isSingle = byPattern.size === 1;
  const tables = [...byPattern.values()].map((paradigm) =>
    details(
      `${paradigm.pattern.titel}: ${paradigm.entry.wort}`,
      [note(paradigm.pattern.merksatz), paradigmTables(topic, paradigm)],
      { isOpen: isSingle },
    ),
  );
  return panel([el('h2', { text: t('tables') }), note(t('lengthMarks')), ...tables]);
}

/** @param {Overview} overview */
const overviewTable = ({ titel, spalten, zeilen }) =>
  table({
    caption: titel,
    columns: spalten,
    rows: zeilen.map(([latin, ...rest]) => ({
      head: { text: latin, lang: 'la' },
      cells: rest.map((text) => ({ text })),
    })),
  });

/**
 * @param {ScreenContext} context
 * @param {{ lektion: string, abschnitt: string }} address
 * @returns {Screen}
 */
export function grammatikScreen({ content }, { lektion, abschnitt }) {
  const section = content.grammar(lektion, abschnitt);
  return {
    title: section.titel,
    element: page(section.titel, [
      panel([
        el('h2', { text: t('rules') }),
        el(
          'ul',
          { class: 'rules' },
          section.regeln.map((text) => el('li', { text })),
        ),
        linkButton(t('practise'), sessionHash({ kind: 'grammatik', lektion, abschnitt })),
      ]),
      section.uebersicht && panel([overviewTable(section.uebersicht)]),
      exampleTables(content, section),
      linkButton(t('terms'), toHash({ name: 'begriffe' }), { variant: 'text' }),
    ]),
  };
}
