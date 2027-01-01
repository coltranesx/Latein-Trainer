import { el } from '../dom.js';
import { icon } from '../icons.js';

/** @typedef {'primary' | 'secondary' | 'text' | 'danger'} ButtonVariant */
/** @typedef {Parameters<typeof icon>[0]} IconName */

/** @type {Record<ButtonVariant, string>} */
const VARIANT_CLASS = {
  primary: 'btn',
  secondary: 'btn btn--secondary',
  text: 'btn btn--text',
  danger: 'btn btn--danger',
};

export const BUTTON_VARIANTS = /** @type {ButtonVariant[]} */ (Object.keys(VARIANT_CLASS));

/**
 * @param {string} label
 * @param {() => void} onClick
 * @param {{ variant?: ButtonVariant, disabled?: boolean }} [options]
 */
export const button = (label, onClick, { variant = 'primary', disabled } = {}) =>
  el('button', {
    class: VARIANT_CLASS[variant],
    text: label,
    attrs: { type: 'button', disabled },
    on: { click: onClick },
  });

/** Sends the form around it, also with the enter key. @param {string} label */
export const submitButton = (label) =>
  el('button', { class: VARIANT_CLASS.primary, text: label, attrs: { type: 'submit' } });

/** @param {string} label @param {string} href @param {{ variant?: ButtonVariant }} [options] */
export const linkButton = (label, href, { variant = 'primary' } = {}) =>
  el('a', { class: VARIANT_CLASS[variant], text: label, attrs: { href } });

/**
 * Changes icon and name in place, so that the button keeps the focus.
 * @param {HTMLButtonElement} element
 * @param {IconName} name
 * @param {string} label
 */
export function setIcon(element, name, label) {
  element.replaceChildren(icon(name));
  element.setAttribute('aria-label', label);
}

/** @param {IconName} name @param {string} label @param {() => void} onClick */
export function iconButton(name, label, onClick) {
  const element = el('button', {
    class: 'btn-icon',
    attrs: { type: 'button' },
    on: { click: onClick },
  });
  setIcon(element, name, label);
  return element;
}
