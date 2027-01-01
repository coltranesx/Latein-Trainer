import assert from 'node:assert/strict';
import { test } from 'node:test';
import { begriffe } from '../../data/begriffe.js';
import { formen } from '../../data/formen/index.js';
import { lektionen } from '../../data/lektionen/index.js';
import { withoutLengthMarks } from '../../js/core/length-marks.js';
import { slotsByForm } from '../../js/core/paradigm.js';
import { createRandom } from '../../js/core/random.js';
import { judgeTyped } from '../../js/core/typed-answer.js';
import { createContent } from '../../js/modes/content.js';
import { createFormQuestion, formItems } from '../../js/modes/form-session.js';
import {
  createBuildQuestion,
  createIdentifyQuestion,
  createTypedQuestion,
  isAccepted,
} from '../../js/modes/forms.js';
import { buildSession, dueWords, repeatQuestions } from '../../js/modes/session.js';
import { createWordQuestion, isInterchangeable, lemmaOf } from '../../js/modes/word-meaning.js';

/** @import { ChoiceQuestion, Progress, Topic } from '../../js/core/types.js' */

const SEEDS = [1, 2, 3, 4, 5];
const TODAY = 100;
const content = createContent({ lektionen, formen, begriffe });

/** @param {number} seed @param {Progress} [progress] */
const sessionContext = (seed, progress = {}) => ({
  content,
  progress,
  today: TODAY,
  random: createRandom(seed),
  isTimed: false,
  isRecallOn: true,
});

/** @param {Topic} topic */
const exercisesOf = (topic) => [
  ...new Set([
    ...topic.uebungen,
    ...lektionen
      .flatMap(({ grammatik = [] }) => grammatik)
      .filter(({ thema }) => thema === topic.id)
      .flatMap(({ uebungen = [] }) => uebungen),
  ]),
];

/** @param {ChoiceQuestion} question */
function assertFourOptions(question) {
  assert.equal(question.options.length, 4, question.id);
  assert.equal(new Set(question.options.map(({ id }) => id)).size, 4, question.id);
  assert.equal(new Set(question.options.map(({ label }) => label)).size, 4, question.id);
  assert.ok(question.options.every(({ label }) => label.trim()));
  assert.equal(question.options.filter(({ id }) => id === question.correctId).length, 1);
}

/** @param {ChoiceQuestion} question */
const wrongIds = (question) =>
  question.options.map(({ id }) => id).filter((id) => id !== question.correctId);

test('every word in its own lesson and in the full pool has one right answer', () => {
  const lessons = lektionen.flatMap(({ wortschatz }) => (wortschatz ? [wortschatz] : []));
  for (const pool of [...lessons, lessons.flat()]) {
    const byId = new Map(pool.map((word) => [word.id, word]));
    for (const seed of SEEDS) {
      const random = createRandom(seed);
      for (const word of pool) {
        const question = createWordQuestion(word, pool, { random, timeLimitMs: null });
        assertFourOptions(question);
        for (const id of wrongIds(question)) {
          const other = byId.get(id);
          assert.ok(other && !isInterchangeable(word, other), `${word.id} / ${id}`);
        }
      }
    }
  }
});

test('words with a shared meaning never compete', () => {
  const all = lektionen.flatMap(({ wortschatz }) => wortschatz ?? []);
  const find = (/** @type {string} */ id) => {
    const word = all.find((entry) => entry.id === id);
    assert.ok(word, id);
    return word;
  };
  const pairs = [
    ['2-bene', '8-bonus'],
    ['1-nam', '6-enim'],
    ['4-solum', '8-tantum'],
    ['8-cito', '10-celer'],
    ['2-ludus', '5-ludus'],
  ];
  for (const [a, b] of pairs) assert.ok(isInterchangeable(find(a), find(b)), `${a} / ${b}`);
});

test('all forms of all topics: build and identify questions are unambiguous', () => {
  for (const topic of formen) {
    const paradigms = content.paradigms(topic.id);
    for (const seed of SEEDS) {
      const context = { random: createRandom(seed), timeLimitMs: null };
      for (const paradigm of paradigms) {
        for (const slot of paradigm.forms.keys()) {
          const task = { itemId: 'x', topic, paradigm, target: slot };
          const question = createBuildQuestion(task, context);
          assertFourOptions(question);
          const plain = question.options.map(({ id }) => withoutLengthMarks(id));
          assert.equal(new Set(plain).size, 4, `${question.id}: nur die Länge unterscheidet`);
          assert.ok(wrongIds(question).every((id) => !isAccepted(paradigm, slot, id)));
        }
        for (const [form, slots] of slotsByForm(paradigm)) {
          const task = { itemId: 'x', topic, paradigm, target: slots[0] };
          const question = createIdentifyQuestion(task, context);
          assert.equal(question.word, form);
          assertFourOptions(question);
          const wrongSlots = wrongIds(question).flatMap((id) => id.split('+'));
          assert.ok(wrongSlots.every((slot) => !slots.includes(slot)));
          assert.ok(wrongSlots.every((slot) => !isAccepted(paradigm, slot, form)));
        }
      }
    }
  }
});

test('identify shows the plain form and explains both spellings', () => {
  const topic = content.topic('nomen');
  const paradigms = content.paradigms('nomen');
  const amica = paradigms.find(({ entry }) => entry.id === 'nomen-amica');
  assert.ok(amica);
  const task = { itemId: 'x', topic, paradigm: amica, target: 'abl-sg' };
  const question = createIdentifyQuestion(task, { random: createRandom(1), timeLimitMs: null });
  assert.equal(question.word, 'amica');
  assert.equal(question.correctId, 'nom-sg+abl-sg');
  assert.deepEqual(
    question.explanation.map(({ params }) => params?.form),
    ['amīca', 'amīcā'],
  );
});

test('every exercise works for every item, and its wrong options say why', () => {
  const all = formen.flatMap((topic) =>
    exercisesOf(topic).flatMap((exercise) =>
      formItems(exercise, topic, content.paradigms(topic.id)).flatMap(({ tasks }) =>
        tasks.map((task) => ({ exercise, task })),
      ),
    ),
  );
  for (const seed of SEEDS) {
    const context = { ...sessionContext(seed), timeLimitMs: null, knownUntil: null };
    for (const { exercise, task } of all) {
      const question = createFormQuestion(exercise, task, context);
      if (question.kind !== 'choice') throw new Error(`${question.id}: keine Auswahl`);
      assertFourOptions(question);
      assert.equal(question.itemId, task.itemId);
      if (exercise !== 'zuordnen') assertNotes(question);
    }
  }
});

/** @param {ChoiceQuestion} question */
function assertNotes({ id, options, correctId }) {
  for (const option of options) {
    assert.equal(Boolean(option.note), option.id !== correctId, `${id}: ${option.label}`);
  }
}

test('agreement: no wrong option fits any case of the noun form', () => {
  const nouns = new Map(content.paradigms('nomen').map((noun) => [noun.entry.id, noun]));
  const topic = content.topic('adjektive');
  for (const seed of [...SEEDS, 6, 7, 8]) {
    const context = { ...sessionContext(seed), timeLimitMs: null, knownUntil: '10' };
    for (const { tasks } of formItems('angleichen', topic, content.paradigms('adjektive'))) {
      for (const task of tasks) {
        const question = /** @type {ChoiceQuestion} */ (
          createFormQuestion('angleichen', task, context)
        );
        const noun = nouns.get(question.id.split(':')[2]);
        assert.ok(noun);
        const slots = [...noun.forms.keys()].filter((slot) =>
          isAccepted(noun, slot, question.word),
        );
        const fits = (/** @type {string} */ form) =>
          slots.some((slot) => isAccepted(task.paradigm, `${slot}-${noun.entry.genus}`, form));
        assert.ok(fits(question.correctId), question.id);
        assert.ok(!wrongIds(question).some(fits), question.id);
      }
    }
  }
});

test('typed forms: slips, real other forms and traps are told apart', () => {
  const topic = content.topic('nomen');
  const find = (/** @type {string} */ id) => {
    const paradigm = content.paradigms('nomen').find(({ entry }) => entry.id === id);
    assert.ok(paradigm);
    return paradigm;
  };
  const rex = createTypedQuestion({
    itemId: 'x',
    topic,
    paradigm: find('nomen-rex'),
    target: 'gen-pl',
  });
  for (const right of ['regum', ' REGUM ', 'r\u0113gum']) {
    assert.equal(judgeTyped(rex, right).verdict, 'correct', right);
  }
  assert.equal(judgeTyped(rex, '  ').verdict, 'empty');
  assert.equal(judgeTyped(rex, 'ragum').verdict, 'slip');
  assert.equal(judgeTyped(rex, 'regium').verdict, 'wrong');
  const other = judgeTyped(rex, 'regem');
  assert.equal(other.verdict, 'wrong');
  assert.equal(other.note?.params?.actual, 'Akkusativ Singular');
  const miles = createTypedQuestion({
    itemId: 'x',
    topic,
    paradigm: find('nomen-miles'),
    target: 'dat-sg',
  });
  for (const turkish of ['M\u0130L\u0130T\u0130', 'm\u0131l\u0131t\u0131']) {
    assert.equal(judgeTyped(miles, turkish).verdict, 'correct', turkish);
  }
  assert.equal(judgeTyped(miles, 'constructor').verdict, 'wrong');
});

test('typed forms: no form or trap of a word passes as a slip or as right by mistake', () => {
  for (const topic of formen) {
    for (const paradigm of content.paradigms(topic.id)) {
      for (const target of paradigm.forms.keys()) {
        const question = createTypedQuestion({ itemId: 'x', topic, paradigm, target });
        const known = [...paradigm.forms.values(), ...(paradigm.traps.get(target) ?? [])];
        for (const form of known) {
          const expected = isAccepted(paradigm, target, form) ? 'correct' : 'wrong';
          assert.equal(judgeTyped(question, form).verdict, expected, `${question.id} ${form}`);
        }
      }
    }
  }
});

/** @returns {import('../../js/modes/session.js').SessionSpec[]} */
function allSessions() {
  const withWords = lektionen.filter(({ wortschatz }) => wortschatz).map(({ id }) => id);
  return [
    { kind: 'gemischt', lektionen: withWords },
    ...lektionen.flatMap((lektion) => [
      ...(lektion.wortschatz
        ? [/** @type {const} */ ({ kind: 'wortschatz', lektion: lektion.id })]
        : []),
      ...(lektion.grammatik ?? []).map(
        ({ id }) =>
          /** @type {const} */ ({ kind: 'grammatik', lektion: lektion.id, abschnitt: id }),
      ),
      ...(lektion.uebersetzung
        ? [/** @type {const} */ ({ kind: 'uebersetzung', lektion: lektion.id })]
        : []),
    ]),
    ...formen.flatMap(({ id, muster }) =>
      Object.keys(muster).map(
        (key) =>
          /** @type {const} */ ({ kind: 'formen', thema: id, muster: [key], nurBekannte: true }),
      ),
    ),
  ];
}

test('every session builds, asks nothing twice and respects the time setting', () => {
  for (const spec of allSessions()) {
    for (const seed of SEEDS) {
      const base = sessionContext(seed);
      const questions = buildSession(spec, { ...base, isTimed: true });
      const name = JSON.stringify(spec);
      assert.ok(questions.length >= 5 && questions.length <= 10, `${name}: ${questions.length}`);
      assert.equal(new Set(questions.map(({ id }) => id)).size, questions.length, name);
      const untimed = buildSession(spec, { ...base, isTimed: false });
      assert.ok(untimed.every(({ timeLimitMs }) => timeLimitMs === null));
      const repeated = repeatQuestions(questions, base.random);
      assert.ok(repeated.every(({ timeLimitMs }) => timeLimitMs === null));
      assert.equal(repeated.length, questions.length);
    }
  }
});

test('a mixed round never asks the same lemma twice', () => {
  const lemmas = new Map(
    lektionen.flatMap(({ wortschatz }) => (wortschatz ?? []).map((w) => [w.id, lemmaOf(w)])),
  );
  for (const seed of SEEDS) {
    const spec = /** @type {const} */ ({ kind: 'gemischt', lektionen: ['1', '2', '4', '5', '7'] });
    const asked = buildSession(spec, sessionContext(seed));
    assert.equal(new Set(asked.map(({ itemId }) => lemmas.get(itemId))).size, asked.length);
  }
});

const due = (/** @type {number} */ level) => ({ level, due: TODAY, isRecalled: false });

test('today: few due words are enough, known ones are asked without options', () => {
  const progress = { '1-amica': due(0), '1-amicus': due(1) };
  const questions = buildSession({ kind: 'heute' }, sessionContext(1, progress));
  const kinds = new Map(questions.map(({ itemId, kind }) => [itemId, kind]));
  assert.deepEqual([kinds.get('1-amica'), kinds.get('1-amicus')], ['choice', 'recall']);
  assert.equal(questions.length, 2);
  assert.deepEqual(buildSession({ kind: 'heute' }, sessionContext(1)), []);
});

test('today: at most ten words, and "without options" can be switched off', () => {
  const words = lektionen.flatMap(({ wortschatz = [] }) => wortschatz).slice(0, 43);
  const progress = Object.fromEntries(words.map(({ id }) => [id, due(3)]));
  const context = { ...sessionContext(1, progress), isRecallOn: false };
  const questions = buildSession({ kind: 'heute' }, context);
  assert.equal(dueWords(context).length, 43);
  assert.equal(questions.length, 10);
  assert.ok(questions.every(({ kind }) => kind === 'choice'));
});

test('a form that was right before is typed the next day', () => {
  const topic = content.topic('vis');
  const items = formItems('bilden', topic, content.paradigms('vis'));
  const progress = Object.fromEntries(items.map(({ id }) => [id, due(1)]));
  const spec = {
    kind: /** @type {const} */ ('formen'),
    thema: 'vis',
    muster: ['vis'],
    nurBekannte: false,
  };
  const kinds = buildSession(spec, sessionContext(2, progress)).map(({ kind }) => kind);
  assert.ok(kinds.includes('typed') && kinds.includes('choice'));
});

test('lessons use only words the learner knows, if the pattern has any', () => {
  const ids = (/** @type {string[]} */ patterns) =>
    content.knownParadigms('nomen', '8', patterns).map(({ entry }) => entry.id);
  assert.ok(ids(['a']).includes('nomen-puella') && !ids(['a']).includes('nomen-rosa'));
  assert.ok(ids(['u']).length > 1);
});
