import { el } from '../dom.js';

/** @typedef {(Node | string | null | undefined | false)[]} Children */
/** @typedef {'default' | 'primary' | 'row'} CardVariant */

/** @type {Record<CardVariant, string>} */
const CARD_CLASS = { default: 'card', primary: 'card card--primary', row: 'card card--row' };

/**
 * Card that leads to another screen.
 * @param {{ title: string, text?: string | false, href: string, variant?: CardVariant }} content
 * @param {Children} [children]
 */
export const linkCard = ({ title, text, href, variant = 'default' }, children = []) =>
  el('a', { class: CARD_CLASS[variant], attrs: { href } }, [
    el('span', { class: 'card__title', text: title }),
    text && el('span', { text }),
    ...children,
  ]);

/**
 * Framed area of a screen.
 * @param {Children} children
 * @param {{ tag?: 'section' | 'div' | 'ul', isCentered?: boolean }} [options]
 */
export const panel = (children, { tag = 'section', isCentered = false } = {}) =>
  el(tag, { class: isCentered ? 'panel panel--center' : 'panel' }, children);

/**
 * Text that can be folded.
 * @param {string} summary
 * @param {Children} children
 * @param {{ isOpen?: boolean }} [options]
 */
export const details = (summary, children, { isOpen = false } = {}) =>
  el('details', { class: 'details', attrs: { open: isOpen } }, [
    el('summary', { text: summary }),
    ...children,
  ]);

/** Framed warning. @param {string} text */
export const notice = (text) => el('p', { class: 'notice', text });
