/** @import { ScreenContext, Screen } from '../screen.js' */
import { t } from '../../texts.js';
import { button } from '../components/buttons.js';
import { fieldset, toggle } from '../components/form-controls.js';
import { note, page } from '../components/page.js';
import { linkCard, panel } from '../components/surfaces.js';
import { el } from '../dom.js';
import { sessionHash, toHash } from '../routes.js';
import { lessonLabel } from '../session-title.js';

/**
 * Check list with "select all" and a start button. Remembers the last choice.
 * @param {ScreenContext} context
 * @param {{ name: string, question: string, options: { id: string, label: string }[],
 *   extra?: HTMLElement, toSessionHash: (ids: string[]) => string }} setup
 */
function checklist({ storage, navigate }, { name, question, options, extra, toSessionHash }) {
  const known = options.map(({ id }) => id);
  const remembered = storage.selection(name)?.filter((id) => known.includes(id));
  const selected = new Set(remembered?.length ? remembered : known);

  const start = button(t('startRound'), () => {
    const ids = known.filter((id) => selected.has(id));
    storage.saveSelection(name, ids);
    navigate(toSessionHash(ids));
  });
  const isAllSelected = () => selected.size === known.length;
  const selectAll = button(
    '',
    () => {
      const shouldSelect = !isAllSelected();
      for (const { input, id } of rows) {
        input.checked = shouldSelect;
        if (shouldSelect) selected.add(id);
        else selected.delete(id);
      }
      refresh();
    },
    { variant: 'text' },
  );

  const rows = options.map(({ id, label }) => {
    const element = toggle(label, {
      type: 'checkbox',
      name,
      checked: selected.has(id),
      onChange: (checked) => {
        if (checked) selected.add(id);
        else selected.delete(id);
        refresh();
      },
    });
    const input = element.querySelector('input');
    if (!input) throw new Error('toggle() must contain an input');
    return { id, element, input };
  });

  function refresh() {
    start.disabled = selected.size === 0;
    selectAll.textContent = t(isAllSelected() ? 'selectNone' : 'selectAll');
  }
  refresh();

  const choices = fieldset(
    question,
    rows.map(({ element }) => element),
  );
  return panel([choices, selectAll, extra, start], { tag: 'div' });
}

/** @param {ScreenContext} context @returns {Screen} */
export function gemischtScreen(context) {
  const options = context.content.lektionen
    .filter(({ wortschatz }) => wortschatz)
    .map((lektion) => ({ id: lektion.id, label: `${lessonLabel(lektion)}: ${lektion.titel}` }));
  return {
    title: t('mixed'),
    element: page(t('mixed'), [
      checklist(context, {
        name: 'gemischt',
        question: t('chooseLessons'),
        options,
        toSessionHash: (lektionen) => sessionHash({ kind: 'gemischt', lektionen }),
      }),
    ]),
  };
}

/** Patterns that share a title are one choice. @param {ScreenContext} context @param {string} topicId */
function patternGroups({ content }, topicId) {
  /** @type {Map<string, string[]>} */
  const groups = new Map();
  for (const [key, { titel }] of Object.entries(content.topic(topicId).muster)) {
    groups.set(titel, [...(groups.get(titel) ?? []), key]);
  }
  return groups;
}

/** @param {ScreenContext} context @returns {Screen} */
export function formenScreen(context) {
  const cards = context.content.formen.map(({ id, titel, muster }) => {
    const isSingle = patternGroups(context, id).size === 1;
    const href = isSingle
      ? sessionHash({ kind: 'formen', thema: id, muster: Object.keys(muster), nurBekannte: false })
      : toHash({ name: 'formenwahl', thema: id });
    return el('li', {}, [linkCard({ title: titel, href })]);
  });
  return {
    title: t('forms'),
    element: page(t('forms'), [note(t('lengthMarks')), el('ul', { class: 'cards' }, cards)]),
  };
}

/** @param {ScreenContext} context @param {string} topicId @returns {Screen} */
export function formenwahlScreen(context, topicId) {
  const { titel } = context.content.topic(topicId);
  const groups = patternGroups(context, topicId);
  const { storage } = context;
  const onlyKnownName = `bekannt-${topicId}`;
  const isOnlyKnown = () => storage.selection(onlyKnownName)?.length !== 0;
  return {
    title: titel,
    element: page(titel, [
      checklist(context, {
        name: `formen-${topicId}`,
        question: t('choosePatterns'),
        options: [...groups.keys()].map((title) => ({ id: title, label: title })),
        extra: toggle(t('onlyKnown'), {
          type: 'checkbox',
          name: onlyKnownName,
          checked: isOnlyKnown(),
          onChange: (checked) => storage.saveSelection(onlyKnownName, checked ? ['ja'] : []),
        }),
        toSessionHash: (titles) => {
          const muster = titles.flatMap((title) => groups.get(title) ?? []);
          return sessionHash({
            kind: 'formen',
            thema: topicId,
            muster,
            nurBekannte: isOnlyKnown(),
          });
        },
      }),
    ]),
  };
}
