/** @import { ScreenContext, Screen } from '../screen.js' */
import { t } from '../../texts.js';
import { note, page } from '../components/page.js';
import { panel } from '../components/surfaces.js';
import { el } from '../dom.js';

/** Glossary of grammar terms. @param {ScreenContext} context @returns {Screen} */
export function begriffeScreen({ content }) {
  const entries = content.begriffe.map(({ begriff, erklaerung, beispiel }) =>
    el('li', { class: 'term' }, [
      el('h2', { text: begriff }),
      el('p', { text: erklaerung }),
      note(beispiel),
    ]),
  );
  return {
    title: t('terms'),
    element: page(t('terms'), [panel(entries, { tag: 'ul' })]),
  };
}
