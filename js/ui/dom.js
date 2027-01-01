/**
 * @typedef {object} ElementProps
 * @property {string} [class]
 * @property {string} [text]
 * @property {string} [lang]
 * @property {Record<string, string | number | boolean | undefined>} [attrs]  false and undefined are left out
 * @property {Record<string, (event: any) => void>} [on]
 */

const ENDING = /(^|[\s(])-(?=\p{L})/gu;

/** Keeps the hyphen of an ending such as "-em" on the same line. @param {string} text */
export const keepEndings = (text) => text.replace(ENDING, '$1\u2011');

/**
 * Creates an element. Text is always set as text, never as HTML.
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {ElementProps} [props]
 * @param {(Node | string | null | undefined | false)[]} [children]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function el(tag, props = {}, children = []) {
  const element = document.createElement(tag);
  if (props.class) element.className = props.class;
  if (props.text !== undefined) element.textContent = keepEndings(props.text);
  if (props.lang) element.lang = props.lang;
  for (const [name, value] of Object.entries(props.attrs ?? {})) {
    if (value === undefined || value === false) continue;
    element.setAttribute(name, value === true ? '' : String(value));
  }
  for (const [name, handler] of Object.entries(props.on ?? {})) {
    element.addEventListener(name, handler);
  }
  for (const child of children) if (child) element.append(child);
  return element;
}
