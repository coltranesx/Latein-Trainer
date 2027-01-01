/** @import { AuthoredItem, Progress, Question, Random, Word } from '../core/types.js' */
/** @import { Content } from './content.js' */
import { dueItems, isReadyForRecall, orderByNeed } from '../core/progress.js';
import { shuffle } from '../core/random.js';
import { createAuthoredQuestion, createTranslationQuestion } from './authored.js';
import { formQuestions } from './form-session.js';
import { createRecallQuestion, createWordQuestion, uniqueLemmas } from './word-meaning.js';

export const QUESTIONS_PER_ROUND = 10;
export const WORD_TIME_MS = 15_000;
export const FORM_TIME_MS = 30_000;

/** Share of hand-written questions when a section also has generated ones. */
const AUTHORED_SHARE = 0.4;

/**
 * @typedef {{ kind: 'heute' }
 *   | { kind: 'wortschatz', lektion: string }
 *   | { kind: 'gemischt', lektionen: readonly string[] }
 *   | { kind: 'grammatik', lektion: string, abschnitt: string }
 *   | { kind: 'uebersetzung', lektion: string }
 *   | { kind: 'formen', thema: string, muster: readonly string[], nurBekannte: boolean }} SessionSpec
 *
 * @typedef {object} SessionContext
 * @property {Content} content
 * @property {Progress} progress
 * @property {number} today
 * @property {Random} random
 * @property {boolean} isTimed
 * @property {boolean} isRecallOn
 */

/**
 * Words that are due today, each dictionary word once.
 * @param {Pick<SessionContext, 'content' | 'progress' | 'today'>} context
 */
export const dueWords = ({ content, progress, today }) =>
  uniqueLemmas(dueItems(content.words(), progress, today));

/**
 * @param {readonly Word[]} asked
 * @param {readonly Word[]} pool  words for the wrong options
 * @param {SessionContext} context
 */
function wordQuestions(asked, pool, { progress, today, random, isTimed, isRecallOn }) {
  const timeLimitMs = isTimed ? WORD_TIME_MS : null;
  return asked
    .slice(0, QUESTIONS_PER_ROUND)
    .map((word) =>
      isRecallOn && isReadyForRecall(progress[word.id], today)
        ? createRecallQuestion(word)
        : createWordQuestion(word, pool, { random, timeLimitMs }),
    );
}

/** @param {readonly string[]} lektionIds @param {SessionContext} context */
function lessonWords(lektionIds, context) {
  const pool = lektionIds.flatMap((id) => context.content.lektion(id).wortschatz ?? []);
  return wordQuestions(uniqueLemmas(orderByNeed(pool, context)), pool, context);
}

/**
 * Wrong options come from the lessons the learner has started, so few due words are enough.
 * @param {SessionContext} context
 */
function todaysWords(context) {
  const { content, progress, random } = context;
  const pool = content.lektionen
    .map(({ wortschatz = [] }) => wortschatz)
    .filter((words) => words.some(({ id }) => progress[id]))
    .flat();
  return shuffle(wordQuestions(dueWords(context), pool, context), random);
}

/** @param {readonly AuthoredItem[]} items @param {number} count @param {SessionContext} context */
function authoredQuestions(items, count, context) {
  const { random, isTimed } = context;
  const timeLimitMs = isTimed ? FORM_TIME_MS : null;
  return orderByNeed(items, context)
    .slice(0, count)
    .map((item) => createAuthoredQuestion(item, { random, timeLimitMs }));
}

/** @param {SessionContext} context */
const formContext = (context) => ({
  ...context,
  timeLimitMs: context.isTimed ? FORM_TIME_MS : null,
});

/** @param {string} lektionId @param {string} sectionId @param {SessionContext} context */
function grammarQuestions(lektionId, sectionId, context) {
  const section = context.content.grammar(lektionId, sectionId);
  const { thema, uebungen = [], aufgaben = [], muster } = section;
  const isMixed = thema !== undefined && aufgaben.length > 0;
  const authoredCount = QUESTIONS_PER_ROUND * (isMixed ? AUTHORED_SHARE : 1);
  const authored = authoredQuestions(aufgaben, authoredCount, context);
  if (thema === undefined) return authored;
  const request = {
    topicId: thema,
    patterns: muster,
    exercises: uebungen,
    count: QUESTIONS_PER_ROUND - authored.length,
    knownUntil: lektionId,
  };
  return shuffle([...authored, ...formQuestions(request, formContext(context))], context.random);
}

/** @param {string} lektionId @param {SessionContext} context */
function translationQuestions(lektionId, context) {
  const sentences = context.content.lektion(lektionId).uebersetzung ?? [];
  return orderByNeed(sentences, context)
    .slice(0, QUESTIONS_PER_ROUND)
    .map((item) => createTranslationQuestion(item, context));
}

/**
 * False for an address whose lesson, section or topic does not exist (any more).
 * @param {SessionSpec} spec
 * @param {Content} content
 */
export function hasContent(spec, { lektionen, formen }) {
  const lesson = (/** @type {string} */ id) => lektionen.find((lektion) => lektion.id === id);
  switch (spec.kind) {
    case 'heute':
      return true;
    case 'wortschatz':
      return Boolean(lesson(spec.lektion)?.wortschatz);
    case 'gemischt':
      return spec.lektionen.length > 0 && spec.lektionen.every((id) => lesson(id)?.wortschatz);
    case 'grammatik':
      return Boolean(lesson(spec.lektion)?.grammatik?.some(({ id }) => id === spec.abschnitt));
    case 'uebersetzung':
      return Boolean(lesson(spec.lektion)?.uebersetzung);
    case 'formen': {
      const topic = formen.find(({ id }) => id === spec.thema);
      return (
        topic !== undefined &&
        spec.muster.length > 0 &&
        spec.muster.every((pattern) => pattern in topic.muster)
      );
    }
  }
}

/**
 * Builds the questions of one round. Only "heute" can be empty: nothing is due.
 * @param {SessionSpec} spec
 * @param {SessionContext} context
 * @returns {Question[]}
 */
export function buildSession(spec, context) {
  if (!hasContent(spec, context.content)) throw new Error(`No content for "${spec.kind}"`);
  switch (spec.kind) {
    case 'heute':
      return todaysWords(context);
    case 'wortschatz':
      return lessonWords([spec.lektion], context);
    case 'gemischt':
      return lessonWords(spec.lektionen, context);
    case 'grammatik':
      return grammarQuestions(spec.lektion, spec.abschnitt, context);
    case 'uebersetzung':
      return translationQuestions(spec.lektion, context);
    case 'formen': {
      const { content } = context;
      const request = {
        topicId: spec.thema,
        patterns: spec.muster,
        exercises: content.topic(spec.thema).uebungen,
        count: QUESTIONS_PER_ROUND,
        knownUntil: spec.nurBekannte ? content.lastLektionId : null,
      };
      return formQuestions(request, formContext(context));
    }
  }
}

/** @param {Question} question @param {Random} random @returns {Question} */
function askAgain(question, random) {
  switch (question.kind) {
    case 'choice':
      return { ...question, timeLimitMs: null, options: shuffle(question.options, random) };
    case 'translation':
      return { ...question, cards: shuffle(question.cards, random) };
    case 'recall':
    case 'typed':
      return question;
  }
}

/**
 * Same questions again, untimed and with new option order.
 * @param {readonly Question[]} questions
 * @param {Random} random
 * @returns {Question[]}
 */
export const repeatQuestions = (questions, random) =>
  shuffle(questions, random).map((question) => askAgain(question, random));
