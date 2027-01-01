/** @import { SessionSpec } from '../modes/session.js' */

/**
 * @typedef {{ name: 'start' }
 *   | { name: 'lektion', id: string }
 *   | { name: 'grammatik', lektion: string, abschnitt: string }
 *   | { name: 'gemischt' }
 *   | { name: 'begriffe' }
 *   | { name: 'stil' }
 *   | { name: 'formen' }
 *   | { name: 'formenwahl', thema: string }
 *   | { name: 'ueben', spec: SessionSpec }} Route
 */

/** @param {...string} parts */
const join = (...parts) => `#/${parts.map(encodeURIComponent).join('/')}`;
const LIST_SEPARATOR = '+';
/** Last part of a form session that prefers words from the lessons. */
const ONLY_KNOWN = 'bekannt';

/** @param {SessionSpec} spec */
export function sessionHash(spec) {
  switch (spec.kind) {
    case 'heute':
      return join('ueben', spec.kind);
    case 'wortschatz':
    case 'uebersetzung':
      return join('ueben', spec.kind, spec.lektion);
    case 'grammatik':
      return join('ueben', spec.kind, spec.lektion, spec.abschnitt);
    case 'gemischt':
      return join('ueben', spec.kind, spec.lektionen.join(LIST_SEPARATOR));
    case 'formen':
      return join(
        'ueben',
        spec.kind,
        spec.thema,
        spec.muster.join(LIST_SEPARATOR),
        ...(spec.nurBekannte ? [ONLY_KNOWN] : []),
      );
  }
}

/** @param {Route} route */
export function toHash(route) {
  switch (route.name) {
    case 'start':
      return '#/';
    case 'lektion':
      return join('lektion', route.id);
    case 'grammatik':
      return join('grammatik', route.lektion, route.abschnitt);
    case 'gemischt':
    case 'begriffe':
    case 'stil':
    case 'formen':
      return join(route.name);
    case 'formenwahl':
      return join('formen', route.thema);
    case 'ueben':
      return sessionHash(route.spec);
  }
}

/** Screen that "back" leads to. @param {Route} route @returns {Route} */
export function parentRoute(route) {
  if (route.name === 'formenwahl') return { name: 'formen' };
  if (route.name === 'grammatik') return { name: 'lektion', id: route.lektion };
  if (route.name !== 'ueben') return { name: 'start' };
  const { spec } = route;
  if (spec.kind === 'heute') return { name: 'start' };
  if (spec.kind === 'gemischt') return { name: 'gemischt' };
  if (spec.kind === 'formen') return { name: 'formen' };
  return { name: 'lektion', id: spec.lektion };
}

/** @param {string[]} parts @returns {SessionSpec | null} */
function parseSession([kind, first, second, third]) {
  if (kind === 'heute') return { kind };
  if (!first) return null;
  if (kind === 'wortschatz' || kind === 'uebersetzung') return { kind, lektion: first };
  if (kind === 'gemischt') return { kind, lektionen: first.split(LIST_SEPARATOR) };
  if (!second) return null;
  if (kind === 'grammatik') return { kind, lektion: first, abschnitt: second };
  if (kind === 'formen') {
    const muster = second.split(LIST_SEPARATOR);
    return { kind, thema: first, muster, nurBekannte: third === ONLY_KNOWN };
  }
  return null;
}

/** @param {string} hash @returns {string[] | null} null if the address is malformed */
function splitHash(hash) {
  try {
    return hash
      .replace(/^#?\/?/, '')
      .split('/')
      .map(decodeURIComponent);
  } catch (error) {
    if (error instanceof URIError) return null;
    throw error;
  }
}

/** @param {string} hash @returns {Route | null} null if the address is unknown */
export function parseRoute(hash) {
  const parts = splitHash(hash);
  if (!parts) return null;
  const [name, first, second] = parts;
  if (!name) return { name: 'start' };
  if (name === 'lektion' && first) return { name, id: first };
  if (name === 'grammatik' && first && second) return { name, lektion: first, abschnitt: second };
  if (name === 'gemischt' || name === 'begriffe' || name === 'stil') return { name };
  if (name === 'formen') return first ? { name: 'formenwahl', thema: first } : { name };
  if (name !== 'ueben') return null;
  const spec = parseSession(parts.slice(1));
  return spec && { name, spec };
}
