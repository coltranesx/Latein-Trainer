/** @import { AppStorage, Theme } from './storage.js' */
import { INTERVAL_DAYS } from '../core/progress.js';
import { POINTS } from '../core/round.js';
import { FORM_TIME_MS, QUESTIONS_PER_ROUND, WORD_TIME_MS } from '../modes/session.js';
import { gameRules, t } from '../texts.js';
import { button } from './components/buttons.js';
import { fieldset, toggle } from './components/form-controls.js';
import { el } from './dom.js';

/**
 * Opens a native modal dialog. The browser traps and restores focus.
 * @param {string} title
 * @param {(close: (value: string) => void) => Node[]} buildContent
 * @returns {Promise<string>} the value passed to close, or '' when dismissed
 */
function openDialog(title, buildContent) {
  const heading = el('h2', { text: title, attrs: { id: 'dialog-title' } });
  const dialog = el('dialog', { class: 'dialog', attrs: { 'aria-labelledby': 'dialog-title' } });
  dialog.append(heading, ...buildContent((value) => dialog.close(value)));
  document.body.append(dialog);
  dialog.addEventListener('dismiss', () => dialog.close(''));
  dialog.showModal();
  /** @type {HTMLElement | null} */ (dialog.querySelector('input[type=radio]:checked'))?.focus();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue);
    });
  });
}

/** Dismisses an open dialog, for example when the back button of the phone is used. */
export function dismissDialog() {
  document.querySelector('dialog[open]')?.dispatchEvent(new Event('dismiss'));
}

/** @returns {Promise<boolean>} true if the round should end */
export async function confirmQuit() {
  const answer = await openDialog(t('quitTitle'), (close) => [
    el('p', { text: t('quitText') }),
    el('div', { class: 'dialog__actions' }, [
      button(t('quitCancel'), () => close('')),
      button(t('quitConfirm'), () => close('quit'), { variant: 'danger' }),
    ]),
  ]);
  return answer === 'quit';
}

const SECOND_MS = 1000;

/** The rules quote the values that the trainer really uses. */
const RULE_NUMBERS = {
  ...POINTS,
  loss: -POINTS.wrong,
  questions: QUESTIONS_PER_ROUND,
  days: new Intl.ListFormat('de').format(INTERVAL_DAYS.map(String)),
  wordSeconds: WORD_TIME_MS / SECOND_MS,
  formSeconds: FORM_TIME_MS / SECOND_MS,
};

/** @type {[Theme, 'themeSystem' | 'themeLight' | 'themeDark'][]} */
const THEME_OPTIONS = [
  ['system', 'themeSystem'],
  ['light', 'themeLight'],
  ['dark', 'themeDark'],
];

/** @param {AppStorage} storage @param {() => void} onChange */
export function openSettings(storage, onChange) {
  const update = (/** @type {Parameters<AppStorage['updateSettings']>[0]} */ change) => {
    storage.updateSettings(change);
    onChange();
  };
  const { theme, isSoundOn, isTimed, isRecallOn } = storage.settings();
  const themes = THEME_OPTIONS.map(([value, key]) =>
    toggle(t(key), {
      type: 'radio',
      name: 'theme',
      checked: value === theme,
      onChange: () => update({ theme: value }),
    }),
  );
  return openDialog(t('settings'), (close) => [
    fieldset(t('theme'), themes),
    toggle(t('sound'), {
      type: 'checkbox',
      name: 'sound',
      checked: isSoundOn,
      onChange: (checked) => update({ isSoundOn: checked }),
    }),
    toggle(t('timed'), {
      type: 'checkbox',
      name: 'timed',
      checked: isTimed,
      onChange: (checked) => update({ isTimed: checked }),
    }),
    toggle(t('recall'), {
      type: 'checkbox',
      name: 'recall',
      checked: isRecallOn,
      onChange: (checked) => update({ isRecallOn: checked }),
    }),
    el('h3', { text: t('gameRules') }),
    el(
      'ul',
      { class: 'rules' },
      gameRules(RULE_NUMBERS).map((text) => el('li', { text })),
    ),
    el('div', { class: 'dialog__actions' }, [button(t('close'), () => close(''))]),
  ]);
}
