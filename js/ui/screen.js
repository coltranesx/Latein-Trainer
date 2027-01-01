/** @import { Clock, Random } from '../core/types.js' */
/** @import { Content } from '../modes/content.js' */
/** @import { createSound } from './sound.js' */
/** @import { AppStorage } from './storage.js' */

/**
 * @typedef {object} Screen
 * @property {string} title
 * @property {HTMLElement} element
 * @property {HTMLElement} [initialFocus]      instead of the heading
 * @property {() => boolean} [isLeaveGuarded]  true while leaving needs a confirmation
 * @property {(event: KeyboardEvent) => void} [onKey]
 * @property {() => void} [pause]
 * @property {() => void} [resume]
 * @property {() => void} [dispose]
 *
 * @typedef {object} ScreenContext
 * @property {Content} content
 * @property {AppStorage} storage
 * @property {Random} random
 * @property {Clock} now
 * @property {() => number} today        number of the calendar day
 * @property {ReturnType<typeof createSound>} sound
 * @property {(hash: string) => void} navigate
 * @property {() => void} reload         opens the current address again
 * @property {() => void} leave          goes to the parent screen
 * @property {() => void} requestLeave   like leave, but asks first if a round is running
 */
export {};
