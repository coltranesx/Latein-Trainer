/** @import { FormExercise, Paradigm, Progress, Question, Random, Topic } from '../core/types.js' */
/** @import { Content } from './content.js' */
/** @import { FormTask } from './forms.js' */
import { isReadyForRecall, orderByNeed } from '../core/progress.js';
import { pick, shuffle } from '../core/random.js';
import { createAgreementQuestion } from './agreement.js';
import {
  buildTargets,
  createBuildQuestion,
  createClassQuestion,
  createIdentifyQuestion,
  createTypedQuestion,
  identifyTargets,
} from './forms.js';
import { createTenseQuestion } from './tense.js';

const NOUN_TOPIC = 'nomen';
const WHOLE_WORD = 'wort';

/**
 * @typedef {object} FormRequest
 * @property {string} topicId
 * @property {readonly string[]} [patterns]
 * @property {readonly FormExercise[]} exercises  repeat an exercise to ask it more often
 * @property {number} count
 * @property {string | null} knownUntil  lesson id: prefer words learned up to this lesson
 *
 * @typedef {object} FormContext
 * @property {Content} content
 * @property {Progress} progress
 * @property {number} today
 * @property {Random} random
 * @property {number | null} timeLimitMs
 * @property {boolean} isRecallOn
 * @property {string | null} knownUntil
 *
 * @typedef {object} Exercise
 * @property {(paradigm: Paradigm, topic: Topic) => string[]} targets  everything that can be asked
 * @property {(task: FormTask, context: FormContext) => Question} create
 */

/** @param {FormTask} task @param {FormContext} context @returns {FormTask} */
function inOtherTense(task, { content }) {
  const topic = content.topic(task.topic.gegenstueck ?? '');
  const paradigm = content
    .paradigms(topic.id)
    .find(({ entry }) => entry.wort === task.paradigm.entry.wort);
  if (!paradigm) throw new Error(`"${task.paradigm.entry.wort}" is missing in "${topic.id}"`);
  return { ...task, topic, paradigm };
}

/** @param {Paradigm} paradigm */
const allSlots = ({ forms }) => [...forms.keys()];

/** Registry of form exercises. A new exercise type is one module and one entry here. */
/** @type {Record<FormExercise, Exercise>} */
const EXERCISES = {
  bilden: {
    targets: buildTargets,
    create: (task, context) =>
      context.isRecallOn && isReadyForRecall(context.progress[task.itemId], context.today)
        ? createTypedQuestion(task)
        : createBuildQuestion(task, context),
  },
  bestimmen: { targets: identifyTargets, create: createIdentifyQuestion },
  zuordnen: { targets: () => [WHOLE_WORD], create: createClassQuestion },
  angleichen: {
    targets: (adjective) => [
      ...new Set(allSlots(adjective).map((id) => id.split('-').slice(0, 2).join('-'))),
    ],
    create: (task, context) =>
      createAgreementQuestion(task, {
        ...context,
        nounTopic: context.content.topic(NOUN_TOPIC),
        nouns: context.content.knownParadigms(NOUN_TOPIC, context.knownUntil),
      }),
  },
  umwandeln: {
    targets: allSlots,
    create: (task, context) => createTenseQuestion(inOtherTense(task, context), task, context),
  },
  zurueckwandeln: {
    targets: allSlots,
    create: (task, context) => createTenseQuestion(task, inOtherTense(task, context), context),
  },
};

/**
 * Progress is kept per exercise, pattern and slot ("genitive plural of the o-declension"), so a
 * rule learned with one word counts for all words of the pattern.
 * @param {FormExercise} exercise
 * @param {Topic} topic
 * @param {readonly Paradigm[]} paradigms
 * @returns {{ id: string, tasks: FormTask[] }[]}
 */
export function formItems(exercise, topic, paradigms) {
  /** @type {Map<string, FormTask[]>} */
  const items = new Map();
  for (const paradigm of paradigms) {
    for (const target of EXERCISES[exercise].targets(paradigm, topic)) {
      const itemId = `${topic.id}:${exercise}:${paradigm.entry.muster}:${target}`;
      const task = { itemId, topic, paradigm, target };
      items.set(itemId, [...(items.get(itemId) ?? []), task]);
    }
  }
  return [...items].map(([id, tasks]) => ({ id, tasks }));
}

/** @param {FormExercise} exercise @param {FormTask} task @param {FormContext} context */
export const createFormQuestion = (exercise, task, context) =>
  EXERCISES[exercise].create(task, context);

/**
 * Takes turns between the exercises; each one offers its weakest items first.
 * @param {FormRequest} request
 * @param {Omit<FormContext, 'knownUntil'>} context
 * @returns {Question[]}
 */
export function formQuestions({ topicId, patterns, exercises, count, knownUntil }, context) {
  const { content, random } = context;
  const topic = content.topic(topicId);
  const paradigms = content.knownParadigms(topicId, knownUntil, patterns);
  if (paradigms.length === 0) throw new Error(`No forms selected for "${topicId}"`);
  const queues = new Map(
    [...new Set(exercises)].map((exercise) => [
      exercise,
      orderByNeed(formItems(exercise, topic, paradigms), context),
    ]),
  );
  const turns = shuffle(exercises, random);

  /** @type {Map<string, Question>} */
  const questions = new Map();
  while (questions.size < count && [...queues.values()].some((queue) => queue.length > 0)) {
    for (const exercise of turns) {
      const item = queues.get(exercise)?.shift();
      if (!item || questions.size === count) continue;
      const task = pick(item.tasks, random);
      const question = createFormQuestion(exercise, task, { ...context, knownUntil });
      if (!questions.has(question.id)) questions.set(question.id, question);
    }
  }
  return [...questions.values()];
}
