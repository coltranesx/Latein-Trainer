import { el } from '../dom.js';

/** @typedef {{ text: string, lang?: string, label?: string }} Cell  label: name for screen readers */

/**
 * Table with a heading for every column and row.
 * @param {{ caption: string, columns: (string | null)[], rows: { head: Cell, cells: Cell[] }[] }} content
 *   null stands for the empty corner above the row headings
 */
export const table = ({ caption, columns, rows }) =>
  el('table', { class: 'table' }, [
    el('caption', { text: caption }),
    el('thead', {}, [
      el(
        'tr',
        {},
        columns.map((text) =>
          text === null ? el('td') : el('th', { text, attrs: { scope: 'col' } }),
        ),
      ),
    ]),
    el(
      'tbody',
      {},
      rows.map(({ head, cells }) =>
        el('tr', {}, [
          el('th', { text: head.text, lang: head.lang, attrs: { scope: 'row' } }),
          ...cells.map(({ text, lang, label }) =>
            el('td', { text, lang, attrs: { 'aria-label': label } }),
          ),
        ]),
      ),
    ),
  ]);
