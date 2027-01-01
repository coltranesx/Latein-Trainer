/** @import { Clock, Random } from '../core/types.js' */
/** @import { Content } from '../modes/content.js' */
/** @import { Route } from './routes.js' */
/** @import { Screen, ScreenContext } from './screen.js' */
/** @import { AppStorage } from './storage.js' */
import { t } from '../texts.js';
import { linkButton } from './components/buttons.js';
import { page } from './components/page.js';
import { confirmQuit, dismissDialog } from './dialogs.js';
import { el } from './dom.js';
import { createHeader } from './header.js';
import { parentRoute, parseRoute, toHash } from './routes.js';
import { formenScreen, formenwahlScreen, gemischtScreen } from './screens/auswahl.js';
import { begriffeScreen } from './screens/begriffe.js';
import { grammatikScreen } from './screens/grammatik.js';
import { lektionScreen } from './screens/lektion.js';
import { roundScreen } from './screens/round.js';
import { startScreen } from './screens/start.js';
import { stilScreen } from './screens/stil.js';
import { createSound } from './sound.js';

/** @returns {Screen} */
const unknownScreen = () => ({
  title: t('unknownPage'),
  element: page(t('unknownPage'), [linkButton(t('home'), '#/')]),
});

/** @param {ScreenContext} context @param {Route} route @returns {Screen} */
function openScreen(context, route) {
  switch (route.name) {
    case 'start':
      return startScreen(context);
    case 'lektion':
      return lektionScreen(context, route.id);
    case 'grammatik':
      return grammatikScreen(context, route);
    case 'gemischt':
      return gemischtScreen(context);
    case 'begriffe':
      return begriffeScreen(context);
    case 'stil':
      return stilScreen(context);
    case 'formen':
      return formenScreen(context);
    case 'formenwahl':
      return formenwahlScreen(context, route.thema);
    case 'ueben':
      return roundScreen(context, route.spec);
  }
}

/**
 * @typedef {object} AppDeps
 * @property {HTMLElement} root
 * @property {Content} content
 * @property {AppStorage} storage
 * @property {Random} random
 * @property {Clock} now
 * @property {() => number} today
 */

/** Owns the current screen: opens it for an address, pauses it, and guards leaving it. */
class App {
  /** @param {AppDeps} deps */
  constructor({ root, ...deps }) {
    this.hash = '';
    this.isDialogOpen = false;
    /** @type {Screen | null} */
    this.screen = null;
    this.main = el('main');
    this.header = createHeader(
      deps.storage,
      (openDialog) => this.withPause(openDialog),
      () => this.goTo(this.parentHash()),
    );
    root.replaceChildren(this.header.element, this.main);
    /** @type {ScreenContext} */
    this.context = {
      ...deps,
      sound: createSound(() => deps.storage.settings().isSoundOn),
      navigate: (hash) => {
        location.hash = hash;
      },
      reload: () => this.show(this.hash),
      leave: () => this.goTo(this.parentHash()),
      requestLeave: () => this.leaveTo(this.parentHash()),
    };
  }

  /**
   * Leaves the current address without keeping it in the history, so that the back button does
   * not open a finished round again. Each history entry knows the address it was opened from.
   * @param {string} hash
   */
  goTo(hash) {
    if (history.state?.from === hash) history.back();
    else location.replace(hash);
  }

  parentHash() {
    const route = parseRoute(this.hash);
    return route ? toHash(parentRoute(route)) : '#/';
  }

  /**
   * The clock of a round stands still while a dialog is open.
   * @template T
   * @param {() => Promise<T>} openDialog
   */
  async withPause(openDialog) {
    this.screen?.pause?.();
    this.isDialogOpen = true;
    try {
      return await openDialog();
    } finally {
      this.isDialogOpen = false;
      if (!document.hidden) this.screen?.resume?.();
    }
  }

  /** @param {string} hash @returns {Screen} */
  open(hash) {
    const route = parseRoute(hash);
    if (!route) return unknownScreen();
    try {
      return openScreen(this.context, route);
    } catch (error) {
      console.error(`Cannot open "${hash}"`, error);
      return unknownScreen();
    }
  }

  /** @param {string} hash */
  show(hash) {
    this.screen?.dispose?.();
    this.hash = hash;
    const screen = this.open(hash);
    this.screen = screen;
    const isStart = parseRoute(hash)?.name === 'start';
    this.header.setBack(isStart || screen.isLeaveGuarded ? null : this.parentHash());
    document.title = isStart ? t('appTitle') : `${screen.title} - ${t('appTitle')}`;
    this.main.replaceChildren(screen.element);
    scrollTo(0, 0);
    (screen.initialFocus ?? this.main.querySelector('h1'))?.focus();
  }

  /** Leaves the screen, after a confirmation if a round is running. @param {string} targetHash */
  async leaveTo(targetHash) {
    if (this.isDialogOpen) return;
    if (this.screen?.isLeaveGuarded?.() && !(await this.withPause(confirmQuit))) return;
    this.screen?.dispose?.();
    this.goTo(targetHash);
  }

  /**
   * Also runs for the back button of the phone. It first closes an open dialog; a running round
   * keeps its address until leaving it is confirmed.
   */
  onHashChange() {
    const target = location.hash;
    if (target === this.hash) return;
    if (!this.isDialogOpen && !this.screen?.isLeaveGuarded?.()) {
      if (history.state === null) history.replaceState({ from: this.hash }, '');
      this.show(target);
      return;
    }
    history.pushState({ from: target }, '', this.hash);
    if (this.isDialogOpen) dismissDialog();
    else this.leaveTo(target);
  }

  onVisibilityChange() {
    if (document.hidden) this.screen?.pause?.();
    else if (!this.isDialogOpen) this.screen?.resume?.();
  }

  start() {
    addEventListener('hashchange', () => this.onHashChange());
    addEventListener('keydown', (event) => {
      if (!this.isDialogOpen) this.screen?.onKey?.(event);
    });
    document.addEventListener('visibilitychange', () => this.onVisibilityChange());
    this.show(location.hash || '#/');
  }
}

/** @param {AppDeps} deps */
export const startApp = (deps) => new App(deps).start();
