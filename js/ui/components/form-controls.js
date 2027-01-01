/** @import { Children } from './surfaces.js' */
import { el } from '../dom.js';

/**
 * @param {string} label
 * @param {{ type: 'checkbox' | 'radio', name: string, checked: boolean, onChange: (checked: boolean) => void }} options
 */
export function toggle(label, { type, name, checked, onChange }) {
  const input = el('input', {
    attrs: { type, name, checked },
    on: { change: () => onChange(input.checked) },
  });
  return el('label', { class: 'toggle' }, [input, el('span', { text: label })]);
}

/** @param {string} legend @param {Children} children */
export const fieldset = (legend, children) =>
  el('fieldset', { class: 'fieldset' }, [el('legend', { text: legend }), ...children]);
