/** @import { Lektion, Progress } from '../../core/types.js' */
/** @import { ScreenContext, Screen } from '../screen.js' */
import { stateOf } from '../../core/progress.js';
import { t } from '../../texts.js';
import { linkButton } from '../components/buttons.js';
import { note, page } from '../components/page.js';
import { badge } from '../components/status.js';
import { details, linkCard, panel } from '../components/surfaces.js';
import { el } from '../dom.js';
import { sessionHash, toHash } from '../routes.js';
import { lessonLabel } from '../session-title.js';
import { wordProgress } from '../word-progress.js';

const STATE_TEXT = /** @type {const} */ ({
  fresh: 'stateFresh',
  started: 'stateStarted',
  secure: 'stateSecure',
});

/** @param {Lektion} lektion @param {Progress} progress */
function wordList({ wortschatz = [] }, progress) {
  const rows = wortschatz.map((word) => {
    const state = stateOf(progress[word.id]);
    return el('li', { class: 'words__row' }, [
      el('span', { lang: 'la' }, [el('strong', { text: word.la }), word.info && ` ${word.info}`]),
      el('span', { text: word.de.join(', ') }),
      state !== 'fresh' && badge(t(STATE_TEXT[state]), { isSecure: state === 'secure' }),
    ]);
  });
  return details(t('wordList'), [el('ul', {}, rows)]);
}

/** @param {Lektion} lektion @param {Progress} progress */
function vocabularySection(lektion, progress) {
  if (!lektion.wortschatz) return null;
  const hash = sessionHash({ kind: 'wortschatz', lektion: lektion.id });
  return panel([
    el('h2', { text: t('vocabulary') }),
    note(t('wordCount', { count: lektion.wortschatz.length })),
    wordProgress(lektion, progress),
    linkButton(t('practise'), hash),
    wordList(lektion, progress),
  ]);
}

/** @param {Lektion} lektion */
function grammarSection({ id, grammatik }) {
  if (!grammatik) return null;
  const items = grammatik.map((section) => {
    const href = toHash({ name: 'grammatik', lektion: id, abschnitt: section.id });
    return el('li', {}, [linkCard({ title: section.titel, href })]);
  });
  return panel([el('h2', { text: t('grammar') }), el('ul', { class: 'cards' }, items)]);
}

/** @param {Lektion} lektion */
function translationSection({ id, uebersetzung }) {
  if (!uebersetzung) return null;
  return panel([
    el('h2', { text: t('translation') }),
    note(t('sentenceCount', { count: uebersetzung.length })),
    linkButton(t('practise'), sessionHash({ kind: 'uebersetzung', lektion: id })),
  ]);
}

/** @param {ScreenContext} context @param {string} id @returns {Screen} */
export function lektionScreen({ content, storage }, id) {
  const lektion = content.lektion(id);
  const label = lessonLabel(lektion);
  const progress = storage.progress();
  return {
    title: label,
    element: page(label === lektion.titel ? label : `${label}: ${lektion.titel}`, [
      vocabularySection(lektion, progress),
      grammarSection(lektion),
      translationSection(lektion),
    ]),
  };
}
