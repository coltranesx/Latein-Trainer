/**
 * Shared type definitions. This module has no runtime content.
 *
 * @typedef {() => number} Random  returns a value in [0, 1)
 * @typedef {() => number} Clock   returns milliseconds
 *
 * @typedef {{ key: string, params?: Record<string, string> }} TextRef  key in js/texts.js
 *
 * @typedef {{ id: string, label: string, latin?: boolean, note?: TextRef }} Option  note: why it is wrong
 *
 * @typedef {object} QuestionBase
 * @property {string} id
 * @property {string} itemId            progress is stored per item
 * @property {string} [entryId]         form table to show after answering
 * @property {TextRef} prompt
 * @property {string} word              Latin text in focus
 * @property {string} [info]            e.g. genitive and gender
 * @property {{ de: string, tr?: string }} [gloss]
 * @property {TextRef[]} explanation
 * @property {number | null} timeLimitMs
 *
 * @typedef {QuestionBase & { kind: 'choice', options: Option[], correctId: string }} ChoiceQuestion
 *
 * @typedef {QuestionBase & {
 *   kind: 'translation',
 *   tokens: string[],
 *   predicate: number[],
 *   subject: number[],
 *   cards: string[],
 *   solutions: string[],
 *   hint: string,
 * }} TranslationQuestion
 *
 * The learner thinks of the meaning, looks at the answer and judges it.
 * @typedef {QuestionBase & { kind: 'recall', answer: string }} RecallQuestion
 *
 * The learner types a form.
 * @typedef {QuestionBase & {
 *   kind: 'typed',
 *   stem: string,
 *   ending: string,
 *   accepted: string[],
 *   notes: Record<string, TextRef>,
 * }} TypedQuestion  accepted forms and the keys of notes carry no length marks
 *
 * @typedef {ChoiceQuestion | RecallQuestion | TypedQuestion | TranslationQuestion} Question
 *
 * @typedef {'correct' | 'partial' | 'wrong' | 'unknown' | 'timeout' | 'passed'} Outcome
 * unknown: the learner says so after looking at the answer
 * @typedef {{ outcome: Outcome, given: string | null, notes?: TextRef[] }} Answer
 * @typedef {Answer & { question: Question }} Result
 *
 * @typedef {object} Word
 * @property {string} id
 * @property {string} la
 * @property {string} [info]
 * @property {'n' | 'v' | 'adj' | 'x' | 'p'} art   noun, verb, adjective, small word, phrase
 * @property {string[]} de
 * @property {string[]} [nichtMit]      ids of near synonyms that must not be wrong options
 *
 * @typedef {{ id: string, base: string, name: string, genus?: string }} Slot
 *
 * @typedef {object} Pattern
 * @property {string} titel
 * @property {string} merksatz
 * @property {Record<string, string>} endungen          slot id -> ending
 * @property {Record<string, string[]>} [fallen]        slot id -> tempting wrong endings
 * @property {Record<string, string[]>} [nebenformen]   slot id -> accepted variant endings
 * @property {Record<string, string>} [hinweise]        slot id -> rule shown after answering
 *
 * @typedef {object} Entry
 * @property {string} id
 * @property {string} wort
 * @property {string} [info]
 * @property {string} stamm
 * @property {string} muster            pattern id
 * @property {string} [genus]
 * @property {string[]} de
 * @property {string} [tr]
 * @property {Record<string, string>} [formen]   irregular forms, slot id -> form
 * @property {Record<string, string[]>} [nebenformen]  slot id -> variant endings of this word only
 * @property {string[]} [fehlend]                slots without a form
 * @property {Record<string, string[]>} [fallen] slot id -> tempting wrong forms of this word
 *
 * @typedef {object} Topic
 * @property {string} id
 * @property {string} titel
 * @property {string} basis             slot id of the dictionary form
 * @property {Slot[]} slots
 * @property {FormExercise[]} uebungen   repeat an entry to ask it more often
 * @property {Record<string, Pattern>} muster
 * @property {string} [tempus]          name of the tense, for verbs
 * @property {string} [gegenstueck]     topic with the same verbs in the other tense
 * @property {Entry[]} eintraege
 *
 * @typedef {object} Paradigm
 * @property {Entry} entry
 * @property {Pattern} pattern
 * @property {Map<string, string>} forms          slot id -> taught form
 * @property {Map<string, Set<string>>} accepted  slot id -> every correct form, without length marks
 * @property {Map<string, string[]>} traps        slot id -> tempting wrong forms
 *
 * Hand-written multiple choice item.
 * @typedef {object} AuthoredItem
 * @property {string} id
 * @property {string} frage            German task
 * @property {string} [la]             Latin text in focus
 * @property {string} [de]             German help
 * @property {string} richtig
 * @property {string[]} falsch         exactly three wrong options
 * @property {boolean} [lateinisch]    options are Latin
 * @property {string} erklaerung
 *
 * Hand-written sentence for the translation exercise.
 * @typedef {object} SentenceItem
 * @property {string} id
 * @property {string} la               words separated by spaces
 * @property {number[]} praedikat      word positions
 * @property {number[]} subjekt        empty if the subject is only in the verb ending
 * @property {string} deutsch          model translation
 * @property {string[]} loesungen      accepted card orders, cards joined by "|"
 * @property {string[]} extra          cards that do not belong in the answer
 * @property {string} hilfe
 *
 * @typedef {'bilden' | 'bestimmen' | 'angleichen' | 'zuordnen' | 'umwandeln' | 'zurueckwandeln'} FormExercise
 *
 * @typedef {{ titel: string, spalten: string[], zeilen: string[][] }} Overview
 *
 * Entry of the glossary; the example is mostly Latin.
 * @typedef {{ begriff: string, erklaerung: string, beispiel: string }} Begriff
 *
 * Grammar section of a lesson: generated exercises (thema + uebungen), written ones, or both.
 * @typedef {object} GrammarSection
 * @property {string} id
 * @property {string} titel
 * @property {string[]} regeln
 * @property {string} [thema]          topic id in data/formen
 * @property {string[]} [muster]       limits the topic to these patterns
 * @property {FormExercise[]} [uebungen]
 * @property {AuthoredItem[]} [aufgaben]
 * @property {Overview} [uebersicht]   table to look things up; its first column is Latin
 *
 * @typedef {object} Lektion
 * @property {string} id
 * @property {string} titel
 * @property {Word[]} [wortschatz]
 * @property {GrammarSection[]} [grammatik]
 * @property {SentenceItem[]} [uebersetzung]
 *
 * @typedef {{ level: number, due: number, isRecalled: boolean }} ItemProgress
 * due: number of the calendar day; isRecalled: known at least once without options
 * @typedef {Record<string, ItemProgress>} Progress
 */
export {};
