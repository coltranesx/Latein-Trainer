/** @import { Children } from './surfaces.js' */
import { el } from '../dom.js';

/** Main heading of a screen; receives focus when the screen opens. @param {string} text */
export const screenTitle = (text) => el('h1', { text, attrs: { tabindex: -1 } });

/** Screen with its heading above evenly spaced content. @param {string} title @param {Children} children */
export const page = (title, children) =>
  el('div', { class: 'stack' }, [screenTitle(title), ...children]);

/** Quiet additional text. @param {string} text @param {{ lang?: string }} [options] */
export const note = (text, { lang } = {}) => el('p', { class: 'muted', text, lang });
