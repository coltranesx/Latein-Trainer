/** @import { Lektion, Progress } from '../../core/types.js' */
/** @import { ScreenContext, Screen } from '../screen.js' */
import { QUESTIONS_PER_ROUND, dueWords, hasContent } from '../../modes/session.js';
import { t } from '../../texts.js';
import { note, screenTitle } from '../components/page.js';
import { linkCard, notice } from '../components/surfaces.js';
import { el } from '../dom.js';
import { parseRoute, sessionHash, toHash } from '../routes.js';
import { lessonLabel, sessionTitle } from '../session-title.js';
import { wordProgress } from '../word-progress.js';

/** @param {Lektion} lektion @param {Progress} progress */
function lessonRow(lektion, progress) {
  const label = lessonLabel(lektion);
  const href = toHash({ name: 'lektion', id: lektion.id });
  return el('li', {}, [
    linkCard(
      { title: label, text: label !== lektion.titel && lektion.titel, href, variant: 'row' },
      [lektion.wortschatz && wordProgress(lektion, progress)],
    ),
  ]);
}

/** @param {number} total */
function dueText(total) {
  if (total === 1) return t('todayOne');
  if (total <= QUESTIONS_PER_ROUND) return t('todayAll', { total });
  return t('todayCount', { count: QUESTIONS_PER_ROUND, total });
}

/** The one thing to do next: words that are due, or the last exercise. @param {ScreenContext} context */
function mainCard({ content, storage, today }) {
  const total = dueWords({ content, progress: storage.progress(), today: today() }).length;
  const variant = 'primary';
  if (total > 0) {
    const href = sessionHash({ kind: 'heute' });
    return linkCard({ title: t('today'), text: dueText(total), href, variant });
  }
  const hash = storage.lastSession();
  const route = hash === null ? null : parseRoute(hash);
  if (route?.name !== 'ueben' || !hasContent(route.spec, content)) return null;
  const text = sessionTitle(route.spec, content);
  return linkCard({ title: t('continueLearning'), text, href: toHash(route), variant });
}

/** @param {ScreenContext} context @returns {Screen} */
export function startScreen(context) {
  const { content, storage } = context;
  const progress = storage.progress();
  return {
    title: t('appTitle'),
    element: el('div', { class: 'stack' }, [
      el('div', { class: 'hero' }, [screenTitle(t('appTitle')), note(t('appSubtitle'))]),
      !storage.isPersistent() && notice(t('storageError')),
      mainCard(context),
      el('div', { class: 'cards' }, [
        linkCard({ title: t('forms'), text: t('formsHint'), href: toHash({ name: 'formen' }) }),
        linkCard({ title: t('mixed'), text: t('mixedHint'), href: toHash({ name: 'gemischt' }) }),
      ]),
      el('h2', { text: t('lessons') }),
      el(
        'ul',
        { class: 'rows' },
        content.lektionen.map((lektion) => lessonRow(lektion, progress)),
      ),
      note(t('secureHint')),
      linkCard({ title: t('terms'), text: t('termsHint'), href: toHash({ name: 'begriffe' }) }),
    ]),
  };
}
