/** @import { Outcome, TextRef } from './core/types.js' */

/** All interface texts. Texts that belong to learning content live in data/. */
const TEXTS = Object.freeze({
  appTitle: 'Latein-Trainer',
  appSubtitle: 'Wortschatz, Grammatik, Formen und Übersetzung',
  home: 'Start',
  back: 'Zurück',
  close: 'Schließen',
  unknownPage: 'Diese Seite gibt es nicht.',
  storageError: 'Dein Lernstand kann in diesem Browser nicht gespeichert werden.',

  continueLearning: 'Weiterlernen',
  lessons: 'Lektionen',
  lesson: 'Lektion {id}',
  today: 'Heute wiederholen',
  todayCount: '{total} Wörter sind heute dran. Eine Runde hat {count}.',
  todayAll: '{total} Wörter sind heute dran.',
  todayOne: '1 Wort ist heute dran.',
  todayDone: 'Für heute bist du fertig.',
  todayDoneHint:
    'Die nächsten Wörter kommen an einem anderen Tag dran. Du kannst jederzeit eine Lektion üben.',
  todayEmpty:
    'Übe zuerst eine Lektion. Danach kommen die Wörter dieser Lektion hier nach einigen Tagen wieder dran.',
  mixed: 'Gemischte Wiederholung',
  mixedHint: 'Vokabeln aus mehreren Lektionen',
  forms: 'Formentrainer',
  formsHint: 'Substantive, Adjektive, Pronomen und Verben üben',
  vocabulary: 'Wortschatz',
  grammar: 'Grammatik',
  translation: 'Übersetzung',
  wordCount: '{count} Wörter',
  sentenceCount: '{count} Sätze',
  secureCount: '{secure} von {total} sicher',
  startedCount: '{secure} von {total} sicher, {started} angefangen',
  secureHint:
    'Sicher heißt: an zwei Tagen richtig, mindestens einmal davon ohne vorgegebene Antworten.',
  stateFresh: 'neu',
  stateStarted: 'angefangen',
  stateSecure: 'sicher',
  wordList: 'Wörter ansehen',
  practise: 'Üben',
  startRound: 'Runde starten',
  selectAll: 'Alle auswählen',
  selectNone: 'Auswahl aufheben',
  chooseLessons: 'Welche Lektionen willst du wiederholen?',
  choosePatterns: 'Was willst du üben?',
  onlyKnown: 'Nur Wörter aus den Lektionen (falls vorhanden)',
  rules: 'Das musst du wissen',
  tables: 'Formentabellen',
  terms: 'Wichtige Begriffe',
  termsHint: 'Kasus, Genus, Prädikat und mehr, kurz erklärt',
  showTable: 'Formentabelle anzeigen',
  lengthMarks:
    'Ein Strich über dem Vokal (ā, ē, ī) heißt: lang gesprochen. In Übungen und vielen Texten fehlen die Striche.',
  singular: 'Singular',
  plural: 'Plural',
  noForm: 'keine Form',
  formOf: 'Formen von {word}',

  points: 'Punkte',
  questionCounter: 'Frage {index} von {total}',
  practiceRound: 'Übung ohne Punkte',
  pass: 'Überspringen ({count})',
  next: 'Weiter',
  toResult: 'Zum Ergebnis',
  quitRound: 'Runde beenden',
  quitTitle: 'Runde wirklich beenden?',
  quitText: 'Die Punkte dieser Runde gehen verloren. Dein Lernstand bleibt erhalten.',
  quitConfirm: 'Ja, beenden',
  quitCancel: 'Weiterspielen',

  promptMeaning: 'Was bedeutet dieses Wort?',
  promptBuild: 'Bilde die Form: {slot}',
  promptIdentify: 'Welche Form von {word} ist das?',
  promptClass: 'Zu welcher Deklination gehört dieses Wort?',
  promptAgreement: 'Welche Form von {word} passt dazu?',
  promptTense: 'Setze ins {tense}. Person und Zahl bleiben gleich.',
  promptTranslate: 'Übersetze den Satz.',
  explainMeaning: '{word}: {meaning}',
  explainForm: '{slot} von {word}: {form}',
  explainIdentify: '{form}: {slots}',
  explainClass: '{word} gehört zu: {title}',
  explainAgreement: '{pair} passt zusammen: {genus}, {slots}',
  explainTense: '{shown} wird zu {form} ({slot})',
  explainTranslation: '{solution}',
  noteOtherForm: '{form} ist {actual}. Gesucht: {wanted}.',
  noteNoForm: '{form} steht nicht in der Formentabelle von {word}.',
  noteOtherSlot: '{slots} heißt {form}.',
  noteNoAgreement: '{form} ist {actual}. Das passt nicht zu {noun}.',
  noteOtherWord: '{meaning}: Das heißt {word}.',
  rule: '{text}',
  plain: '{text}',

  stepPredicate: '1. Tippe auf das Prädikat des Hauptsatzes.',
  stepSubject: '2. Wer oder was? Tippe auf das Subjekt des Hauptsatzes.',
  stepBuild: '3. Tippe die Karten in der richtigen Reihenfolge an. Zwei bleiben übrig.',
  subjectInVerb: 'Das Subjekt steckt in der Endung des Verbs.',
  predicateLabel: 'Prädikat',
  subjectLabel: 'Subjekt',
  notPredicate: 'Das ist es nicht. Suche im Hauptsatz ein Verb mit einer Personalendung.',
  notSubject: 'Das ist es nicht. Suche im Hauptsatz einen Nominativ, der zum Prädikat passt.',
  notThisToken: 'nicht richtig',
  yourAnswer: 'Deine Übersetzung',
  emptyAnswer: 'Noch keine Karte gewählt',
  availableCards: 'Karten',
  undo: 'Letzte Karte zurück',
  check: 'Prüfen',
  secondTry: 'Ab Karte {position} stimmt es noch nicht. Du hast noch einen Versuch.',

  recallHint: 'Überlege zuerst. Sieh dir dann die Antwort an.',
  recallShow: 'Antwort zeigen',
  recallRule: 'Eine der Bedeutungen genügt.',
  recallKnown: 'Gewusst',
  recallUnknown: 'Noch nicht gewusst',
  recallChange: 'Bewertung ändern',
  typedHint: 'Striche über den Vokalen brauchst du nicht.',
  typedSlip: 'Fast! Die Endung stimmt. Prüfe die Schreibung und versuche es noch einmal.',

  outcomeCorrect: 'Richtig!',
  outcomePartial: 'Richtig im zweiten Versuch',
  outcomeWrong: 'Leider falsch',
  outcomeUnknown: 'Noch nicht gewusst',
  outcomeTimeout: 'Die Zeit ist um',
  outcomePassed: 'Übersprungen',
  givenAnswer: 'Deine Antwort: {answer}',

  result: 'Ergebnis',
  praiseTop: 'Hervorragend!',
  praiseGood: 'Gut gemacht!',
  praiseKeepGoing: 'Übung macht den Meister!',
  correct: 'Richtig',
  wrong: 'Falsch',
  notKnown: 'Nicht gewusst',
  partial: 'Im 2. Versuch',
  passed: 'Übersprungen',
  accuracy: '{percent} % richtig',
  mistakes: 'Das schaust du dir noch einmal an',
  noMistakes: 'Keine Fehler in dieser Runde.',
  repeatMistakes: 'Fehler wiederholen',
  newRound: 'Neue Runde',

  settings: 'Einstellungen und Regeln',
  theme: 'Design',
  themeSystem: 'Wie das Gerät',
  themeLight: 'Hell',
  themeDark: 'Dunkel',

  // Style sample page, for development only
  style: 'Musterseite',
  styleHint: 'Für die Entwicklung: alle Bausteine in beiden Themen. Nichts hier wird gespeichert.',
  styleColors: 'Farben',
  styleTextRoles: 'Schrift',
  stylePaddings: 'Innenabstände',
  styleSpaces: 'Abstände',
  styleButtons: 'Knöpfe',
  styleSurfaces: 'Karten und Flächen',
  styleControls: 'Auswahl und Tabelle',
  styleQuestions: 'Fragen',
  styleFeedback: 'Rückmeldungen',
  styleStatus: 'Lernstand',
  styleSample: 'Übersprungene Wörter: nōmen gentīle',

  sound: 'Töne',
  soundOn: 'Töne ausschalten',
  soundOff: 'Töne einschalten',
  timed: 'Mit Zeitlimit (nur bei Auswahlfragen)',
  recall: 'Auch ohne vorgegebene Antworten fragen',
  gameRules: 'So geht es',
  gameRulesText: [
    'Eine Runde hat bis zu {questions} Fragen.',
    'Richtig: {correct} Punkte. Falsch: {loss} Punkte Abzug. Zeit abgelaufen: {timeout} Punkte.',
    'Ab dem zweiten Tag fragt der Trainer auch ohne vorgegebene Antworten. Noch nicht gewusst: {unknown} Punkte.',
    'Wörter kommen nach {days} Tagen wieder dran.',
    'Mit Zeitlimit: {wordSeconds} Sekunden für Vokabeln, {formSeconds} Sekunden für Formen.',
    'Übersetzung: {correct} Punkte im ersten, {partial} im zweiten Versuch.',
    'Einmal pro Runde darfst du eine Frage überspringen.',
    'Tastatur: Mit 1 bis 4 wählst du eine Antwort, mit Enter geht es weiter.',
  ],
});

/** @typedef {Exclude<keyof typeof TEXTS, 'gameRulesText'>} TextKey */

/** @typedef {Record<string, string | number>} TextParams */

/** @param {string} text @param {TextParams} params */
const fill = (text, params) =>
  text.replace(/\{(\w+)\}/g, (_, name) => {
    if (!(name in params)) throw new Error(`Missing parameter "${name}" for "${text}"`);
    return String(params[name]);
  });

/** @param {TextKey} key @param {TextParams} [params] */
export const t = (key, params = {}) => fill(TEXTS[key], params);

/** @param {TextParams} params */
export const gameRules = (params) => TEXTS.gameRulesText.map((text) => fill(text, params));

/** @param {string} key @returns {key is TextKey} */
const isTextKey = (key) => key in TEXTS && key !== 'gameRulesText';

/** Resolves a text reference created by a question module. @param {TextRef} ref */
export function resolveText({ key, params }) {
  if (!isTextKey(key)) throw new Error(`Unknown text "${key}"`);
  return t(key, params);
}

/** @type {Record<Outcome, TextKey>} */
export const OUTCOME_TEXT = {
  correct: 'outcomeCorrect',
  partial: 'outcomePartial',
  wrong: 'outcomeWrong',
  unknown: 'outcomeUnknown',
  timeout: 'outcomeTimeout',
  passed: 'outcomePassed',
};
