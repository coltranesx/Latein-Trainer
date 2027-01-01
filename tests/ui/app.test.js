import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { begriffe } from '../../data/begriffe.js';
import { formen } from '../../data/formen/index.js';
import { lektionen } from '../../data/lektionen/index.js';
import { createRandom } from '../../js/core/random.js';
import { createContent } from '../../js/modes/content.js';
import { t } from '../../js/texts.js';
import { startApp } from '../../js/ui/app.js';
import { choiceView } from '../../js/ui/interactions/choice-view.js';
import { typedView } from '../../js/ui/interactions/typed-view.js';
import { createStorage } from '../../js/ui/storage.js';
import { asFake, buttonNamed, fakeFocus, installFakeDom } from './fake-dom.js';
import { createFakeBackend } from './fake-storage.js';

/** @import { Answer, ChoiceQuestion, TypedQuestion } from '../../js/core/types.js' */

const TODAY = 100;
const content = createContent({ lektionen, formen, begriffe });
const words = content.lektion('1').wortschatz ?? [];

let body = installFakeDom();
let storage = createStorage(createFakeBackend);

beforeEach(() => {
  body = installFakeDom();
  const backend = createFakeBackend();
  storage = createStorage(() => backend);
  storage.updateSettings({ isSoundOn: false });
});

/** @param {string} hash */
function open(hash) {
  const root = asFake(document.createElement('div'));
  body.append(root);
  startApp({
    root: /** @type {HTMLElement} */ (/** @type {unknown} */ (root)),
    content,
    storage,
    random: createRandom(1),
    now: () => 0,
    today: () => TODAY,
  });
  if (hash !== location.hash) location.hash = hash;
}

const press = (/** @type {string} */ label) => buttonNamed(body, label).click();
const options = () => body.all().filter((element) => element.classList.contains('option'));
const word = () => {
  const shown = body.all().find((element) => element.classList.contains('question__word'));
  return words.find(({ la }) => la === shown?.textContent) ?? assert.fail('no word');
};
/** @param {boolean} isRight */
function answer(isRight) {
  const meaning = word().de.join(', ');
  const found = options().find((option) => option.textContent.includes(meaning) === isRight);
  (found ?? assert.fail('no option')).click();
}
/** Lets a closed dialog hand over its answer. */
const settle = () => new Promise((resolve) => setImmediate(resolve));

test('the right option is right, a wrong one says why', () => {
  /** @type {ChoiceQuestion} */
  const question = {
    kind: 'choice',
    id: 'q',
    itemId: 'q',
    prompt: { key: 'promptMeaning' },
    word: 'rex',
    explanation: [],
    timeLimitMs: null,
    options: [
      { id: 'a', label: 'der König' },
      { id: 'b', label: 'das Gesetz', note: { key: 'rule', params: { text: 'lex' } } },
    ],
    correctId: 'a',
  };
  /** @type {Answer[]} */
  const answers = [];
  const view = choiceView(question, (given) => answers.push(given));
  const buttons = asFake(view.element)
    .all()
    .filter(({ tag }) => tag === 'button');
  for (const button of buttons) button.click();
  assert.deepEqual(answers, [
    { outcome: 'correct', given: 'der König', notes: [] },
    { outcome: 'wrong', given: 'das Gesetz', notes: [{ key: 'rule', params: { text: 'lex' } }] },
  ]);
  view.reveal({ ...answers[1], question });
  assert.ok(buttons.every(({ disabled }) => disabled));
  assert.ok(buttons[0].classList.contains('option--correct'));
  assert.ok(buttons[1].classList.contains('option--wrong'));
});

test('a slip in a typed form may be corrected once, for half the points', () => {
  /** @type {TypedQuestion} */
  const question = {
    kind: 'typed',
    id: 'q',
    itemId: 'q',
    prompt: { key: 'promptMeaning' },
    word: 'amicus',
    explanation: [],
    timeLimitMs: null,
    stem: 'amic',
    ending: 'orum',
    accepted: ['amicorum'],
    notes: {},
  };
  /** @type {Answer[]} */
  const answers = [];
  const view = typedView(question, (given) => answers.push(given));
  const input = asFake(view.initialFocus);
  const submit = (/** @type {string} */ text) => {
    input.value = text;
    buttonNamed(asFake(view.element), t('check')).click();
  };
  submit('');
  submit('amcorum');
  assert.deepEqual(answers, []);
  submit('amicorum');
  assert.deepEqual(answers, [{ outcome: 'partial', given: 'amicorum' }]);

  /** @type {Answer[]} */
  const secondAnswers = [];
  const again = typedView(question, (given) => secondAnswers.push(given));
  for (const text of ['amcorum', 'amcorum']) {
    asFake(again.initialFocus).value = text;
    buttonNamed(asFake(again.element), t('check')).click();
  }
  assert.deepEqual(
    secondAnswers.map(({ outcome }) => outcome),
    ['wrong'],
  );
});

test('answers change the progress once, repeating mistakes does not', () => {
  open('#/ueben/wortschatz/1');
  const first = word();
  answer(false);
  assert.deepEqual(storage.progress(), {
    [first.id]: { level: 0, due: TODAY + 1, isRecalled: false },
  });
  while (body.all().some(({ textContent }) => textContent === t('next'))) {
    press(t('next'));
    answer(true);
  }
  press(t('toResult'));
  const learned = storage.progress();
  assert.equal(Object.values(learned).filter(({ level }) => level === 1).length, 9);
  press(t('repeatMistakes'));
  assert.equal(word().id, first.id);
  answer(true);
  assert.deepEqual(storage.progress(), learned);
});

test('a changed self-assessment replaces the first one', () => {
  const { id } = words[0];
  storage.saveItem(id, { level: 1, due: TODAY, isRecalled: false });
  open('#/ueben/heute');
  press(t('recallShow'));
  press(t('recallKnown'));
  assert.deepEqual(storage.progress()[id], { level: 2, due: TODAY + 3, isRecalled: true });
  const score = (/** @type {number} */ points) => `${t('points')}: ${points}`;
  assert.ok(body.textContent.includes(score(10)));
  press(t('recallChange'));
  assert.ok(body.textContent.includes(score(0)));
  assert.deepEqual(storage.progress()[id], { level: 0, due: TODAY + 1, isRecalled: false });
});

test('leaving a running round needs a confirmation', async () => {
  open('#/lektion/1');
  location.hash = '#/ueben/wortschatz/1';
  history.back();
  assert.equal(location.hash, '#/ueben/wortschatz/1');
  press(t('quitCancel'));
  await settle();
  assert.equal(options().length, 4);

  press(t('quitRound'));
  press(t('quitConfirm'));
  await settle();
  assert.equal(location.hash, '#/lektion/1');
  assert.equal(options().length, 0);
});

test('the back button of the phone closes an open dialog first', async () => {
  open('#/ueben/wortschatz/1');
  press(t('quitRound'));
  history.back();
  await settle();
  assert.equal(body.querySelector('dialog'), null);
  assert.equal(options().length, 4);
});

test('a stored exercise that no longer exists does not block the start page', () => {
  const gone = ['wortschatz/99', 'formen/nomen/gibtsnicht', 'grammatik/9/gibtsnicht'];
  for (const session of gone) {
    storage.saveLastSession(`#/ueben/${session}`);
    open('#/');
    assert.ok(body.textContent.includes(t('lessons')), session);
    assert.ok(!body.textContent.includes(t('continueLearning')), session);
  }
  storage.saveLastSession('#/ueben/wortschatz/1');
  open('#/');
  assert.ok(body.textContent.includes(t('continueLearning')));
});

test('only the daily round can be empty; other empty addresses are unknown', (context) => {
  context.mock.method(console, 'error', () => {});
  open('#/ueben/heute');
  assert.ok(body.textContent.includes(t('todayEmpty')));
  location.hash = '#/ueben/uebersetzung/1';
  assert.ok(body.textContent.includes(t('unknownPage')));
  assert.equal(fakeFocus.element?.tag, 'h1');
});
