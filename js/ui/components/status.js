import { el } from '../dom.js';
import { icon } from '../icons.js';

/** @param {{ label: string, value: number, max: number }} content */
export const progressBar = ({ label, value, max }) =>
  el('div', { class: 'progress' }, [
    el('progress', { attrs: { value, max, 'aria-label': label } }),
    el('span', { class: 'progress__label', text: label }),
  ]);

/** How well a word is known. @param {string} label @param {{ isSecure: boolean }} options */
export const badge = (label, { isSecure }) =>
  el('span', { class: isSecure ? 'badge badge--secure' : 'badge' }, [
    isSecure && icon('correct'),
    label,
  ]);

/** @typedef {'correct' | 'partial' | 'notKnown' | 'passed'} StatName */

/** @type {Record<StatName, string>} */
const STAT_CLASS = {
  correct: 'stat stat--correct',
  partial: 'stat',
  notKnown: 'stat stat--notKnown',
  passed: 'stat',
};

/** Figures side by side. @param {{ name: StatName, label: string, value: number }[]} figures */
export const stats = (figures) =>
  el(
    'dl',
    { class: 'stats' },
    figures.map(({ name, label, value }) =>
      el('div', { class: STAT_CLASS[name] }, [
        el('dt', { text: label }),
        el('dd', { text: String(value) }),
      ]),
    ),
  );
