import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { formen } from '../../data/formen/index.js';
import { lektionen } from '../../data/lektionen/index.js';
import { withoutLengthMarks } from '../../js/core/length-marks.js';
import { buildParadigms, slotsByForm } from '../../js/core/paradigm.js';

const MAX_MEANING_LENGTH = 62;
const words = lektionen.flatMap((lektion) => lektion.wortschatz ?? []);
const sections = lektionen.flatMap((lektion) => lektion.grammatik ?? []);
const authored = sections.flatMap((section) => section.aufgaben ?? []);
const sentences = lektionen.flatMap((lektion) => lektion.uebersetzung ?? []);

/** @param {readonly { id: string }[]} items */
const assertUniqueIds = (items) => {
  const ids = items.map(({ id }) => id);
  assert.deepEqual(
    ids.filter((id, i) => ids.indexOf(id) !== i),
    [],
  );
};

test('every lesson file is listed in the index', () => {
  const folder = new URL('../../data/lektionen/', import.meta.url);
  const index = readFileSync(new URL('index.js', folder), 'utf8');
  const files = readdirSync(folder).filter((file) => file !== 'index.js');
  for (const file of files) assert.ok(index.includes(`./${file}`), `${file} fehlt in index.js`);
  assert.equal(lektionen.length, files.length);
  assertUniqueIds(lektionen);
});

test('every form topic is listed in the index', async () => {
  const folder = new URL('../../data/formen/', import.meta.url);
  const files = readdirSync(folder).filter((file) => file !== 'index.js');
  const modules = await Promise.all(files.map((file) => import(new URL(file, folder).href)));
  const topics = modules
    .flatMap((module) => Object.values(module))
    .filter((value) => value?.eintraege !== undefined);
  assert.deepEqual(new Set(topics), new Set(formen));
});

test('progress ids are unique across all content', () => {
  const entries = formen.flatMap((topic) => topic.eintraege);
  assertUniqueIds([...words, ...authored, ...sentences, ...entries]);
  for (const { id } of words) assert.match(id, /^[a-z0-9-]+$/);
});

test('words are complete; nouns carry an article; near synonyms exist', () => {
  const ids = new Set(words.map(({ id }) => id));
  for (const word of words) {
    assert.ok(word.la.trim() && word.de.length > 0 && word.de.every((m) => m.trim()), word.id);
    assert.ok(word.de.join(', ').length <= MAX_MEANING_LENGTH, `${word.id} ist zu lang`);
    if (word.art === 'n') for (const m of word.de) assert.match(m, /^(der|die|das) /, word.id);
    for (const other of word.nichtMit ?? []) assert.ok(ids.has(other), `${word.id} -> ${other}`);
  }
});

test('grammar sections offer exercises and refer to known topics and patterns', () => {
  for (const section of sections) {
    const topic = formen.find(({ id }) => id === section.thema);
    assert.equal(Boolean(section.thema), Boolean(topic), section.id);
    assert.ok(section.regeln.length > 0, section.id);
    assert.ok(section.uebungen?.length || section.aufgaben?.length, section.id);
    for (const pattern of section.muster ?? []) assert.ok(topic?.muster[pattern], pattern);
  }
});

test('written exercises have exactly four different options', () => {
  for (const item of authored) {
    assert.equal(new Set([item.richtig, ...item.falsch]).size, 4, item.id);
  }
});

test('sentences: positions exist and every solution can be laid with the cards', () => {
  for (const item of sentences) {
    const tokenCount = item.la.split(' ').length;
    assert.ok(item.praedikat.length > 0, item.id);
    for (const i of [...item.praedikat, ...item.subjekt]) assert.ok(i < tokenCount, item.id);
    const sorted = item.loesungen.map((solution) => solution.split('|').sort().join('|'));
    assert.equal(new Set(sorted).size, 1, `${item.id}: Karten weichen ab`);
    const plain = (/** @type {string} */ text) => text.toLowerCase().replace(/[,.]/g, '');
    assert.equal(plain(item.deutsch), plain(item.loesungen[0].replaceAll('|', ' ')), item.id);
    assert.equal(item.extra.length, 2, `${item.id}: "Zwei bleiben übrig"`);
    for (const card of item.extra) assert.ok(!sorted[0].split('|').includes(card), item.id);
  }
});

test('noun forms match the forms of the old trainer, apart from length marks', () => {
  const url = new URL('../fixtures/nomen-formen.json', import.meta.url);
  const expected = JSON.parse(readFileSync(url, 'utf8'));
  const nomen = formen.find(({ id }) => id === 'nomen');
  assert.ok(nomen);
  const actual = Object.fromEntries(
    buildParadigms(nomen).map(({ entry, forms }) => [
      withoutLengthMarks(entry.wort),
      Object.fromEntries([...forms].map(([slot, form]) => [slot, withoutLengthMarks(form)])),
    ]),
  );
  for (const [word, forms] of Object.entries(expected)) assert.deepEqual(actual[word], forms, word);
});

/** Hand-checked rows with length marks: [topic, word, slot, form] */
const KNOWN_FORMS = [
  ['nomen', 'amīca', 'nom-sg', 'amīca'],
  ['nomen', 'amīca', 'abl-sg', 'amīcā'],
  ['nomen', 'amīcus', 'gen-pl', 'amīcōrum'],
  ['nomen', 'dōnum', 'nom-pl', 'dōna'],
  ['nomen', 'rēx', 'gen-sg', 'rēgis'],
  ['nomen', 'rēx', 'nom-pl', 'rēgēs'],
  ['nomen', 'pater', 'gen-pl', 'patrum'],
  ['nomen', 'māter', 'akk-sg', 'mātrem'],
  ['nomen', 'homō', 'dat-pl', 'hominibus'],
  ['nomen', 'soror', 'gen-sg', 'sorōris'],
  ['nomen', 'ōrātor', 'nom-sg', 'ōrātor'],
  ['nomen', 'nōmen', 'akk-pl', 'nōmina'],
  ['nomen', 'sermō', 'abl-sg', 'sermōne'],
  ['nomen', 'animal', 'abl-sg', 'animālī'],
  ['nomen', 'senātus', 'nom-sg', 'senātus'],
  ['nomen', 'senātus', 'gen-sg', 'senātūs'],
  ['nomen', 'cornū', 'nom-sg', 'cornū'],
  ['nomen', 'rēs', 'gen-sg', 'reī'],
  ['nomen', 'rēs', 'akk-sg', 'rem'],
  ['nomen', 'diēs', 'gen-sg', 'diēī'],
  ['nomen', 'diēs', 'abl-sg', 'diē'],
  ['adjektive', 'ingēns', 'akk-sg-n', 'ingēns'],
  ['adjektive', 'ingēns', 'abl-sg-f', 'ingentī'],
  ['adjektive', 'turpis', 'nom-pl-n', 'turpia'],
  ['adjektive', 'turpis', 'akk-pl-m', 'turpēs'],
  ['adjektive', 'ācer', 'nom-sg-f', 'ācris'],
  ['adjektive', 'ācer', 'gen-pl-m', 'ācrium'],
  ['adjektive', 'celer', 'nom-sg-n', 'celere'],
  ['adjektive', 'bonus', 'nom-sg-f', 'bona'],
  ['adjektive', 'bonus', 'abl-sg-f', 'bonā'],
  ['adjektive', 'pulcher', 'akk-sg-m', 'pulchrum'],
  ['adjektive', 'miser', 'nom-sg-f', 'misera'],
  ['adjektive', 'līber', 'gen-pl-n', 'līberōrum'],
  ['relativpronomen', 'quī', 'gen-sg-f', 'cuius'],
  ['relativpronomen', 'quī', 'abl-sg-f', 'quā'],
  ['relativpronomen', 'quī', 'gen-pl-f', 'quārum'],
  ['vis', 'vīs', 'akk-sg', 'vim'],
  ['vis', 'vīs', 'nom-pl', 'vīrēs'],
  ['vis', 'vīs', 'abl-pl', 'vīribus'],
  ['praesens', 'laudāre', '2-sg', 'laudās'],
  ['praesens', 'laudāre', '3-sg', 'laudat'],
  ['praesens', 'audīre', '1-pl', 'audīmus'],
  ['praesens', 'audīre', '3-pl', 'audiunt'],
  ['praesens', 'capere', '1-sg', 'capiō'],
  ['praesens', 'capere', '1-pl', 'capimus'],
  ['praesens', 'dīcere', '3-pl', 'dīcunt'],
  ['praesens', 'posse', '2-pl', 'potestis'],
  ['imperfekt', 'laudāre', '1-sg', 'laudābam'],
  ['imperfekt', 'laudāre', '2-sg', 'laudābās'],
  ['imperfekt', 'audīre', '3-pl', 'audiēbant'],
  ['praesens', 'bibere', '3-sg', 'bibit'],
  ['imperfekt', 'bibere', '3-sg', 'bibēbat'],
  ['imperfekt', 'dēbēre', '3-pl', 'dēbēbant'],
  ['imperfekt', 'posse', '1-pl', 'poterāmus'],
];

test('hand-checked forms of all topics', () => {
  for (const [topicId, word, slot, form] of KNOWN_FORMS) {
    const topic = formen.find(({ id }) => id === topicId);
    assert.ok(topic);
    const paradigm = buildParadigms(topic).find(({ entry }) => entry.wort === word);
    assert.equal(paradigm?.forms.get(slot), form, `${word} ${slot}`);
  }
});

test('form trainer and vocabulary spell a word with the same length marks', () => {
  const byPlain = new Map(words.map(({ la }) => [withoutLengthMarks(la), la]));
  for (const { wort } of formen.flatMap((topic) => topic.eintraege)) {
    assert.equal(wort, byPlain.get(withoutLengthMarks(wort)) ?? wort);
  }
});

test('length marks follow the sound rules: no long vowel before final -m, -t, -nt', () => {
  for (const topic of formen) {
    for (const paradigm of buildParadigms(topic)) {
      for (const form of paradigm.forms.values()) {
        assert.ok(form, paradigm.entry.wort);
        assert.doesNotMatch(form, /[āēīōū](m|t|nt)$/);
      }
      assert.ok(slotsByForm(paradigm).size >= 4, paradigm.entry.wort);
    }
  }
});

test('sentences and written exercises carry no length marks, as in school texts', () => {
  for (const { id, la } of [...sentences, ...authored]) {
    assert.equal(la, la && withoutLengthMarks(la), id);
  }
});

test('only some nouns accept a second ablative: civi, but not urbi', () => {
  const nomen = formen.find(({ id }) => id === 'nomen');
  assert.ok(nomen);
  const byId = new Map(buildParadigms(nomen).map((paradigm) => [paradigm.entry.id, paradigm]));
  assert.ok(byId.get('nomen-civis')?.accepted.get('abl-sg')?.has('civi'));
  assert.equal(byId.get('nomen-urbs')?.accepted.get('abl-sg')?.has('urbi'), false);
});

test('verbs exist in both tenses, and the topics point at each other', () => {
  const byId = new Map(formen.map((topic) => [topic.id, topic]));
  for (const topic of formen.filter(({ tempus }) => tempus)) {
    const other = byId.get(topic.gegenstueck ?? '');
    assert.equal(other?.gegenstueck, topic.id);
    const verbs = (/** @type {typeof topic} */ { eintraege }) => eintraege.map(({ wort }) => wort);
    assert.deepEqual(verbs(topic), verbs(other ?? topic));
  }
});

test('overviews have a cell for every column', () => {
  for (const { uebersicht } of sections) {
    for (const row of uebersicht?.zeilen ?? [])
      assert.equal(row.length, uebersicht?.spalten.length);
  }
});
