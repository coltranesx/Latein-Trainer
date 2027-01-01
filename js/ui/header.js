/** @import { AppStorage } from './storage.js' */
import { t } from '../texts.js';
import { iconButton, setIcon } from './components/buttons.js';
import { openSettings } from './dialogs.js';
import { el } from './dom.js';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Page header with back link, sound switch and settings. Also applies theme changes.
 * @param {AppStorage} storage
 * @param {(openDialog: () => Promise<unknown>) => void} showDialog
 * @param {() => void} goBack
 */
export function createHeader(storage, showDialog, goBack) {
  const back = el('a', {
    class: 'header__back',
    text: t('back'),
    attrs: { href: '#/' },
    on: {
      click: (event) => {
        event.preventDefault();
        goBack();
      },
    },
  });
  const toggleSound = () => {
    storage.updateSettings({ isSoundOn: !storage.settings().isSoundOn });
    applySettings();
  };
  const soundButton = iconButton('soundOn', t('soundOn'), toggleSound);
  const settingsButton = iconButton('settings', t('settings'), () =>
    showDialog(() => openSettings(storage, applySettings)),
  );

  function applySettings() {
    const { theme, isSoundOn } = storage.settings();
    const isDark = theme === 'dark' || (theme === 'system' && matchMedia(DARK_QUERY).matches);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    const sound = isSoundOn ? 'soundOn' : 'soundOff';
    setIcon(soundButton, sound, t(sound));
  }

  matchMedia(DARK_QUERY).addEventListener('change', applySettings);
  applySettings();

  return {
    element: el('header', { class: 'header' }, [back, soundButton, settingsButton]),
    /** @param {string | null} href  null hides the link */
    setBack(href) {
      back.hidden = href === null;
      back.href = href ?? '#/';
    },
  };
}
