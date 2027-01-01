/** @import { Outcome, Question } from '../../core/types.js' */
/** @import { ScreenContext, Screen } from '../screen.js' */
/** @import { InteractionView } from '../interactions/interaction.js' */
import { buildSession } from '../../modes/session.js';
import { OUTCOME_TEXT, t } from '../../texts.js';
import { BUTTON_VARIANTS, button, iconButton, linkButton } from '../components/buttons.js';
import { fieldset, toggle } from '../components/form-controls.js';
import { note, page } from '../components/page.js';
import { badge, progressBar, stats } from '../components/status.js';
import { details, linkCard, notice, panel } from '../components/surfaces.js';
import { el } from '../dom.js';
import { paradigmTables } from '../paradigm-table.js';
import { feedbackView, interactionFor } from '../question-view.js';
import { COLORS, PADDINGS, SPACES, TEXT_ROLES } from '../style-tokens.js';

const HOME = '#/';
const THEMES = /** @type {const} */ ([
  ['light', 'themeLight'],
  ['dark', 'themeDark'],
]);
const OUTCOMES = /** @type {Outcome[]} */ (Object.keys(OUTCOME_TEXT));
const ignore = () => {};

const SAMPLE_CLASS = {
  color: 'sample-color',
  text: 'sample-text',
  padding: 'sample-padding',
  space: 'sample-space',
};

/**
 * Shows one token; the class reads it from the property --sample.
 * @param {keyof typeof SAMPLE_CLASS} kind
 * @param {string} token
 * @param {string} text
 */
function sample(kind, token, text) {
  const element = el('p', { class: SAMPLE_CLASS[kind], text });
  element.style.setProperty('--sample', `var(--${token})`);
  return element;
}

/** Name and current value of a token that does not depend on the theme. @param {string} token */
const described = (token) =>
  `${token}: ${getComputedStyle(document.documentElement).getPropertyValue(`--${token}`)}`;

/** @param {Parameters<typeof t>[0]} title @param {(Node | string)[]} children */
const group = (title, children) => panel([el('h3', { text: t(title) }), ...children]);

const tokenGroups = () => [
  group(
    'styleColors',
    COLORS.map((token) => sample('color', token, token)),
  ),
  group(
    'styleTextRoles',
    TEXT_ROLES.flatMap((token) => [note(token), sample('text', token, t('styleSample'))]),
  ),
  group(
    'stylePaddings',
    PADDINGS.map((token) => {
      const element = sample('padding', token, '');
      element.append(el('span', { text: described(token) }));
      return element;
    }),
  ),
  group(
    'styleSpaces',
    SPACES.map((token) => sample('space', token, described(token))),
  ),
];

const buttonGroup = () =>
  group('styleButtons', [
    ...BUTTON_VARIANTS.map((variant) =>
      el('div', { class: 'row' }, [
        button(t('check'), ignore, { variant }),
        button(t('check'), ignore, { variant, disabled: true }),
        button(t('repeatMistakes'), ignore, { variant }),
      ]),
    ),
    el('div', { class: 'row' }, [
      linkButton(t('home'), HOME),
      iconButton('settings', t('settings'), ignore),
      iconButton('close', t('quitRound'), ignore),
    ]),
  ]);

const surfaceGroup = () => {
  const content = { title: t('forms'), text: t('formsHint'), href: HOME };
  return group('styleSurfaces', [
    el('div', { class: 'cards' }, [
      linkCard(content),
      linkCard({ ...content, variant: 'primary' }),
      linkCard({ ...content, variant: 'row' }),
    ]),
    panel([el('p', { class: 'praise', text: t('praiseTop') })], { isCentered: true }),
    notice(t('storageError')),
  ]);
};

/** @param {ScreenContext} context @param {string} theme */
function controlGroup({ content }, theme) {
  const topic = content.formen[0];
  const [paradigm] = content.paradigms(topic.id);
  const toggles = /** @type {const} */ (['radio', 'checkbox']).flatMap((type) =>
    [true, false].map((checked) =>
      toggle(t(checked ? 'sound' : 'timed'), {
        type,
        name: `sample-${theme}-${type}`,
        checked,
        onChange: ignore,
      }),
    ),
  );
  return group('styleControls', [
    fieldset(t('settings'), toggles),
    details(t('wordList'), [note(t('lengthMarks'))]),
    details(t('showTable'), [paradigmTables(topic, paradigm)], { isOpen: true }),
  ]);
}

const statusGroup = () =>
  group('styleStatus', [
    ...[0, 1, 2].map((value) => progressBar({ label: `${value} / 2`, value, max: 2 })),
    badge(t('stateStarted'), { isSecure: false }),
    badge(t('stateSecure'), { isSecure: true }),
    stats(
      /** @type {const} */ (['correct', 'partial', 'notKnown', 'passed']).map((name, value) => ({
        name,
        label: t(name),
        value,
      })),
    ),
  ]);

/** Answered with a wrong option, so that all states of an option are visible. @param {Question} question */
function answeredChoice(question) {
  const view = interactionFor(question, ignore);
  if (question.kind !== 'choice') return view;
  const wrong = question.options.find(({ id }) => id !== question.correctId);
  view.reveal({ question, outcome: 'wrong', given: wrong?.label ?? null });
  return view;
}

/** @param {Question} choice @param {Outcome} [outcome] @returns {InteractionView} */
function typedSample(choice, outcome) {
  const { id, itemId, prompt, word, explanation, timeLimitMs } = choice;
  const base = { id, itemId, prompt, word, explanation, timeLimitMs };
  /** @type {Question} */
  const question = { ...base, kind: 'typed', stem: '', ending: '', accepted: [], notes: {} };
  const view = interactionFor(question, ignore);
  view.initialFocus?.removeAttribute('aria-labelledby');
  view.initialFocus?.setAttribute('aria-label', t('yourAnswer'));
  if (outcome) view.reveal({ question, outcome, given: null });
  return view;
}

/** @param {Question} choice @param {Question} translation */
const questionGroups = (choice, translation) => [
  group(
    'styleQuestions',
    [
      interactionFor(choice, ignore),
      answeredChoice(choice),
      typedSample(choice),
      typedSample(choice, 'correct'),
      typedSample(choice, 'wrong'),
      interactionFor(translation, ignore),
    ].map(({ element }) => element),
  ),
  group(
    'styleFeedback',
    OUTCOMES.map((outcome) => feedbackView({ question: choice, outcome, given: null })),
  ),
];

/** @param {ScreenContext} context @returns {Question[]} a word question and a sentence */
function sampleQuestions({ content, random, today }) {
  const withSentences = content.lektionen.find((l) => l.wortschatz && l.uebersetzung);
  if (!withSentences) throw new Error('No lesson with words and sentences');
  const session = {
    content,
    random,
    today: today(),
    progress: {},
    isTimed: false,
    isRecallOn: false,
  };
  return /** @type {const} */ (['wortschatz', 'uebersetzung']).map(
    (kind) => buildSession({ kind, lektion: withSentences.id }, session)[0],
  );
}

/**
 * Every component and token in both themes. Reached only by its address; stores nothing.
 * @param {ScreenContext} context
 * @returns {Screen}
 */
export function stilScreen(context) {
  const [choice, translation] = sampleQuestions(context);
  const frames = THEMES.map(([theme, title]) =>
    el('section', { class: 'sample-frame', attrs: { 'data-theme': theme } }, [
      el('h2', { text: t(title) }),
      ...tokenGroups(),
      buttonGroup(),
      surfaceGroup(),
      controlGroup(context, theme),
      statusGroup(),
      ...questionGroups(choice, translation),
    ]),
  );
  return {
    title: t('style'),
    element: page(t('style'), [
      note(t('styleHint')),
      el('div', { class: 'sample-frames' }, frames),
    ]),
  };
}
