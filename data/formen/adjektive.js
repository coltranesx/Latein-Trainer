import { GENUS_SLOTS, endungen } from './slots.js';

const ABLATIV = 'Adjektive der 3. Deklination haben im Ablativ Singular -ī.';
const GENITIV = 'Adjektive der 3. Deklination haben im Genitiv Plural -ium.';
const NEUTRUM = 'Neutrum Plural der Adjektive der 3. Deklination: -ia.';

/** @param {string} zeile */
const e = (zeile) => endungen(GENUS_SLOTS, zeile);

/** Reihenfolge je Kasus: m f n; Singular Nom. Gen. Dat. Akk. Abl., dann Plural. */
const DRITTE_PLURAL = 'ēs ēs ia  ium ium ium  ibus ibus ibus  ēs ēs ia  ibus ibus ibus';

const DRITTE_FALLEN = {
  'abl-sg-m': ['e'],
  'abl-sg-f': ['e'],
  'abl-sg-n': ['e'],
  'nom-pl-n': ['a'],
  'akk-pl-n': ['a'],
  'gen-pl-m': ['um', 'ōrum'],
  'gen-pl-f': ['um', 'ārum'],
  'gen-pl-n': ['um', 'ōrum'],
  'dat-pl-m': ['īs'],
  'dat-pl-f': ['īs'],
  'dat-pl-n': ['īs'],
};

const DRITTE_HINWEISE = {
  'abl-sg-m': ABLATIV,
  'abl-sg-f': ABLATIV,
  'abl-sg-n': ABLATIV,
  'gen-pl-m': GENITIV,
  'gen-pl-f': GENITIV,
  'gen-pl-n': GENITIV,
  'nom-pl-n': NEUTRUM,
  'akk-pl-n': NEUTRUM,
};

const DRITTE_NEBENFORMEN = { 'akk-pl-m': ['īs'], 'akk-pl-f': ['īs'] };

const muster = {
  'a-o': {
    titel: 'Adjektive der a- und o-Deklination',
    merksatz: 'Maskulinum und Neutrum wie dominus und templum, Femininum wie amīca. Auf -er enden miser, līber und pulcher. Bei pulcher fällt das e weg: pulchra, pulchrum.',
    endungen: e('us a um  ī ae ī  ō ae ō  um am um  ō ā ō  ī ae a  ōrum ārum ōrum  īs īs īs  ōs ās a  īs īs īs'),
    fallen: { 'dat-pl-m': ['ibus'], 'abl-pl-f': ['ibus'], 'gen-sg-n': ['is'] },
  },
  einendig: {
    titel: 'Einendige Adjektive',
    merksatz: 'Im Nominativ Singular gibt es für m, f und n nur eine Form.',
    endungen: e(`- - -  is is is  ī ī ī  em em -  ī ī ī  ${DRITTE_PLURAL}`),
    fallen: DRITTE_FALLEN,
    nebenformen: DRITTE_NEBENFORMEN,
    hinweise: DRITTE_HINWEISE,
  },
  zweiendig: {
    titel: 'Zweiendige Adjektive',
    merksatz: 'Im Nominativ Singular haben m und f -is, das Neutrum hat -e.',
    endungen: e(`is is e  is is is  ī ī ī  em em e  ī ī ī  ${DRITTE_PLURAL}`),
    fallen: DRITTE_FALLEN,
    nebenformen: DRITTE_NEBENFORMEN,
    hinweise: DRITTE_HINWEISE,
  },
  dreiendig: {
    titel: 'Dreiendige Adjektive der 3. Deklination',
    merksatz: 'Im Nominativ Singular gibt es für m, f und n je eine eigene Form.',
    endungen: e(`- is e  is is is  ī ī ī  em em e  ī ī ī  ${DRITTE_PLURAL}`),
    fallen: DRITTE_FALLEN,
    nebenformen: DRITTE_NEBENFORMEN,
    hinweise: DRITTE_HINWEISE,
  },
};

/** Einendige Adjektive: eine Form fuer alle Genera, auch im Akkusativ Neutrum. @param {string} form */
const einForm = (form) => ({
  'nom-sg-m': form,
  'nom-sg-f': form,
  'nom-sg-n': form,
  'akk-sg-n': form,
});

/** @type {import('../../js/core/types.js').Topic} */
export const adjektive = {
  id: 'adjektive',
  titel: 'Adjektive',
  basis: 'nom-sg-m',
  slots: GENUS_SLOTS,
  uebungen: ['bilden', 'bestimmen', 'angleichen'],
  muster,
  eintraege: [
    { id: 'adj-bonus', wort: 'bonus', info: 'bona, bonum', stamm: 'bon', muster: 'a-o', de: ['gut'], tr: 'iyi' },
    { id: 'adj-magnus', wort: 'māgnus', info: 'māgna, māgnum', stamm: 'māgn', muster: 'a-o', de: ['groß'], tr: 'büyük' },
    { id: 'adj-clarus', wort: 'clārus', info: 'clāra, clārum', stamm: 'clār', muster: 'a-o', de: ['hell', 'berühmt'], tr: 'parlak, ünlü' },
    { id: 'adj-miser', wort: 'miser', info: 'misera, miserum', stamm: 'miser', muster: 'a-o', de: ['unglücklich', 'arm'], tr: 'mutsuz, zavallı', formen: { 'nom-sg-m': 'miser' } },
    { id: 'adj-liber', wort: 'līber', info: 'lībera, līberum', stamm: 'līber', muster: 'a-o', de: ['frei'], tr: 'özgür', formen: { 'nom-sg-m': 'līber' } },
    { id: 'adj-pulcher', wort: 'pulcher', info: 'pulchra, pulchrum', stamm: 'pulchr', muster: 'a-o', de: ['schön'], tr: 'güzel', formen: { 'nom-sg-m': 'pulcher' }, fallen: { 'akk-sg-m': ['pulcherum'], 'gen-sg-m': ['pulcherī'] } },
    { id: 'adj-ingens', wort: 'ingēns', info: 'Gen. ingentis', stamm: 'ingent', muster: 'einendig', de: ['riesig'], tr: 'devasa', formen: einForm('ingēns') },
    { id: 'adj-potens', wort: 'potēns', info: 'Gen. potentis', stamm: 'potent', muster: 'einendig', de: ['mächtig'], tr: 'güçlü, kudretli', formen: einForm('potēns') },
    { id: 'adj-prudens', wort: 'prūdēns', info: 'Gen. prūdentis', stamm: 'prūdent', muster: 'einendig', de: ['klug'], tr: 'akıllı, tedbirli', formen: einForm('prūdēns') },
    { id: 'adj-vehemens', wort: 'vehemēns', info: 'Gen. vehementis', stamm: 'vehement', muster: 'einendig', de: ['heftig'], tr: 'şiddetli', formen: einForm('vehemēns') },
    { id: 'adj-felix', wort: 'fēlīx', info: 'Gen. fēlīcis', stamm: 'fēlīc', muster: 'einendig', de: ['glücklich'], tr: 'mutlu, şanslı', formen: einForm('fēlīx') },
    { id: 'adj-turpis', wort: 'turpis', info: 'turpe', stamm: 'turp', muster: 'zweiendig', de: ['hässlich', 'schändlich'], tr: 'çirkin, utanç verici' },
    { id: 'adj-omnis', wort: 'omnis', info: 'omne', stamm: 'omn', muster: 'zweiendig', de: ['jeder', 'ganz'], tr: 'her, bütün' },
    { id: 'adj-fortis', wort: 'fortis', info: 'forte', stamm: 'fort', muster: 'zweiendig', de: ['tapfer', 'stark'], tr: 'cesur, güçlü' },
    { id: 'adj-levis', wort: 'levis', info: 'leve', stamm: 'lev', muster: 'zweiendig', de: ['leicht'], tr: 'hafif' },
    { id: 'adj-incolumis', wort: 'incolumis', info: 'incolume', stamm: 'incolum', muster: 'zweiendig', de: ['unverletzt'], tr: 'sağ salim' },
    { id: 'adj-acer', wort: 'ācer', info: 'ācris, ācre', stamm: 'ācr', muster: 'dreiendig', de: ['scharf', 'heftig'], tr: 'keskin, sert', formen: { 'nom-sg-m': 'ācer' } },
    { id: 'adj-celer', wort: 'celer', info: 'celeris, celere', stamm: 'celer', muster: 'dreiendig', de: ['schnell'], tr: 'hızlı' },
  ],
};
