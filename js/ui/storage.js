/** @import { ItemProgress } from '../core/types.js' */
import { parseProgress } from '../core/progress.js';

/** All projects of one GitHub Pages account share one storage, hence the prefix. */
const PREFIX = 'latein-trainer:';

/** @typedef {'system' | 'light' | 'dark'} Theme */
/** @typedef {{ theme: Theme, isSoundOn: boolean, isTimed: boolean, isRecallOn: boolean }} Settings */
/** @typedef {ReturnType<typeof createStorage>} AppStorage */

/** @type {Settings} */
const DEFAULT_SETTINGS = { theme: 'light', isSoundOn: true, isTimed: false, isRecallOn: true };
const THEMES = ['system', 'light', 'dark'];

/** @param {unknown} value @returns {Settings} */
function parseSettings(value) {
  const stored = /** @type {Partial<Settings>} */ (value ?? {});
  const flag = (/** @type {unknown} */ input, /** @type {boolean} */ fallback) =>
    typeof input === 'boolean' ? input : fallback;
  return {
    theme: stored.theme && THEMES.includes(stored.theme) ? stored.theme : DEFAULT_SETTINGS.theme,
    isSoundOn: flag(stored.isSoundOn, DEFAULT_SETTINGS.isSoundOn),
    isTimed: flag(stored.isTimed, DEFAULT_SETTINGS.isTimed),
    isRecallOn: flag(stored.isRecallOn, DEFAULT_SETTINGS.isRecallOn),
  };
}

/** @param {unknown} value @returns {Record<string, string[]>} */
function parseSelections(value) {
  if (typeof value !== 'object' || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([, ids]) => Array.isArray(ids) && ids.every((id) => typeof id === 'string'),
    ),
  );
}

/**
 * Reads the browser storage on every access, because another tab may have written to it. Values
 * that the browser refuses to keep stay in memory for this visit; `isPersistent` then turns false.
 * @param {() => Storage} getBackend  may throw when storage is blocked
 */
export function createStorage(getBackend) {
  let isPersistent = true;
  /** @type {Map<string, unknown>} */
  const unsaved = new Map();

  /** @param {unknown} error */
  function reportFailure(error) {
    if (isPersistent) console.warn('Storage is not available', error);
    isPersistent = false;
  }

  /** @param {string} key @returns {string | null} */
  function readText(key) {
    try {
      return getBackend().getItem(PREFIX + key);
    } catch (error) {
      reportFailure(error);
      return null;
    }
  }

  /** An unreadable value is lost, but new ones can still be stored. @param {string} key @returns {unknown} */
  function read(key) {
    if (unsaved.has(key)) return unsaved.get(key);
    try {
      return JSON.parse(readText(key) ?? 'null');
    } catch (error) {
      console.warn(`Stored value "${key}" is broken`, error);
      return null;
    }
  }

  /** @param {string} key @param {unknown} value */
  function write(key, value) {
    try {
      getBackend().setItem(PREFIX + key, JSON.stringify(value));
      unsaved.delete(key);
    } catch (error) {
      unsaved.set(key, value);
      reportFailure(error);
    }
  }

  const settings = () => parseSettings(read('settings'));
  const progress = () => parseProgress(read('progress'));
  const selections = () => parseSelections(read('selections'));

  return {
    isPersistent: () => isPersistent,
    settings,
    progress,
    /** @returns {string | null} */
    lastSession() {
      const hash = read('last-session');
      return typeof hash === 'string' ? hash : null;
    },
    /** @param {string} name @returns {string[] | null} */
    selection: (name) => selections()[name] ?? null,
    /** @param {Partial<Settings>} change */
    updateSettings: (change) => write('settings', { ...settings(), ...change }),
    /** @param {string} itemId @param {ItemProgress} item */
    saveItem: (itemId, item) => write('progress', { ...progress(), [itemId]: item }),
    /** @param {string} hash */
    saveLastSession: (hash) => write('last-session', hash),
    /** @param {string} name @param {string[]} ids */
    saveSelection: (name, ids) => write('selections', { ...selections(), [name]: ids }),
  };
}
