/** @import { Begriff, Lektion, Paradigm, Topic } from '../core/types.js' */
import { withoutLengthMarks } from '../core/length-marks.js';
import { buildParadigms } from '../core/paradigm.js';
import { lemmaOf } from './word-meaning.js';

/** @typedef {ReturnType<typeof createContent>} Content */

/**
 * Read access to all lessons and form topics. Unknown ids throw, so a wrong link is noticed.
 * @param {{ lektionen: readonly Lektion[], formen: readonly Topic[], begriffe: readonly Begriff[] }} data
 */
export function createContent({ lektionen, formen, begriffe }) {
  const paradigms = new Map(formen.map((topic) => [topic.id, buildParadigms(topic)]));

  /** @param {string} id */
  function lektion(id) {
    const found = lektionen.find((entry) => entry.id === id);
    if (!found) throw new Error(`Unknown lesson "${id}"`);
    return found;
  }

  /** @param {string} id */
  function topic(id) {
    const found = formen.find((entry) => entry.id === id);
    if (!found) throw new Error(`Unknown form topic "${id}"`);
    return found;
  }

  /**
   * @param {string} topicId
   * @param {readonly string[]} [patterns]  limits the result to these patterns
   * @returns {Paradigm[]}
   */
  function paradigmsOf(topicId, patterns) {
    topic(topicId);
    const all = paradigms.get(topicId) ?? [];
    return patterns ? all.filter(({ entry }) => patterns.includes(entry.muster)) : all;
  }

  /** Dictionary words of all lessons up to this one. @param {string} lektionId */
  function lemmasUntil(lektionId) {
    const end = lektionen.indexOf(lektion(lektionId)) + 1;
    return new Set(
      lektionen.slice(0, end).flatMap(({ wortschatz = [] }) => wortschatz.map(lemmaOf)),
    );
  }

  return {
    lektionen,
    formen,
    begriffe,
    lastLektionId: lektionen[lektionen.length - 1].id,
    words: () => lektionen.flatMap(({ wortschatz = [] }) => wortschatz),
    lektion,
    topic,
    /** @param {string} lektionId @param {string} sectionId */
    grammar(lektionId, sectionId) {
      const found = lektion(lektionId).grammatik?.find(({ id }) => id === sectionId);
      if (!found) throw new Error(`Unknown grammar section "${lektionId}/${sectionId}"`);
      return found;
    },
    paradigms: paradigmsOf,
    /**
     * Words the learner has met up to a lesson. A pattern without any known word keeps all of its
     * words, so that it can still be practised.
     * @param {string} topicId
     * @param {string | null} lektionId  null: no limit
     * @param {readonly string[]} [patterns]
     * @returns {Paradigm[]}
     */
    knownParadigms(topicId, lektionId, patterns) {
      const all = paradigmsOf(topicId, patterns);
      if (lektionId === null) return all;
      const lemmas = lemmasUntil(lektionId);
      const isKnown = (/** @type {Paradigm} */ { entry }) =>
        lemmas.has(withoutLengthMarks(entry.wort).toLowerCase());
      const knownPatterns = new Set(all.filter(isKnown).map(({ entry }) => entry.muster));
      return all.filter((item) => isKnown(item) || !knownPatterns.has(item.entry.muster));
    },
    /** @param {string} entryId @returns {{ topic: Topic, paradigm: Paradigm } | null} */
    findParadigm(entryId) {
      for (const entry of formen) {
        const paradigm = paradigms.get(entry.id)?.find((item) => item.entry.id === entryId);
        if (paradigm) return { topic: entry, paradigm };
      }
      return null;
    },
  };
}
