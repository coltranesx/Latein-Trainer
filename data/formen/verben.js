import { endungen, personSlots } from './slots.js';

const PRAESENS_SLOTS = personSlots('Präsens');
const IMPERFEKT_SLOTS = personSlots('Imperfekt');

/** Beide Zeiten haben dieselben Slot-ids. @param {string} zeile */
const e = (zeile) => endungen(PRAESENS_SLOTS, zeile);

const KONJUGATIONEN = {
  a: { titel: 'a-Konjugation' },
  e: { titel: 'e-Konjugation' },
  i: { titel: 'i-Konjugation' },
  kons: { titel: 'konsonantische Konjugation' },
  misch: { titel: 'gemischte Konjugation' },
};

/** Stamm ohne Kennvokal, damit jede Endungstabelle den Vokal sichtbar enthaelt. */
const REGELMAESSIG = [
  { id: 'laudare', wort: 'laudāre', stamm: 'laud', muster: 'a', de: ['loben'], tr: 'övmek' },
  { id: 'vocare', wort: 'vocāre', stamm: 'voc', muster: 'a', de: ['rufen'], tr: 'çağırmak' },
  { id: 'portare', wort: 'portāre', stamm: 'port', muster: 'a', de: ['tragen'], tr: 'taşımak' },
  { id: 'videre', wort: 'vidēre', stamm: 'vid', muster: 'e', de: ['sehen'], tr: 'görmek' },
  { id: 'timere', wort: 'timēre', stamm: 'tim', muster: 'e', de: ['fürchten'], tr: 'korkmak' },
  { id: 'habere', wort: 'habēre', stamm: 'hab', muster: 'e', de: ['haben'], tr: 'sahip olmak' },
  { id: 'debere', wort: 'dēbēre', stamm: 'dēb', muster: 'e', de: ['müssen', 'sollen'], tr: 'zorunda olmak' },
  { id: 'audire', wort: 'audīre', stamm: 'aud', muster: 'i', de: ['hören'], tr: 'duymak' },
  { id: 'venire', wort: 'venīre', stamm: 'ven', muster: 'i', de: ['kommen'], tr: 'gelmek' },
  { id: 'dicere', wort: 'dīcere', info: 'dīcō', stamm: 'dīc', muster: 'kons', de: ['sagen'], tr: 'söylemek' },
  { id: 'petere', wort: 'petere', info: 'petō', stamm: 'pet', muster: 'kons', de: ['aufsuchen', 'bitten'], tr: 'istemek, yönelmek' },
  { id: 'currere', wort: 'currere', info: 'currō', stamm: 'curr', muster: 'kons', de: ['laufen'], tr: 'koşmak' },
  { id: 'bibere', wort: 'bibere', info: 'bibō', stamm: 'bib', muster: 'kons', de: ['trinken'], tr: 'içmek' },
  { id: 'capere', wort: 'capere', info: 'capiō', stamm: 'cap', muster: 'misch', de: ['fangen', 'nehmen'], tr: 'yakalamak, almak' },
  { id: 'facere', wort: 'facere', info: 'faciō', stamm: 'fac', muster: 'misch', de: ['machen'], tr: 'yapmak' },
  { id: 'fugere', wort: 'fugere', info: 'fugiō', stamm: 'fug', muster: 'misch', de: ['fliehen'], tr: 'kaçmak' },
];

const UNREGELMAESSIG = [
  { id: 'esse', wort: 'esse', info: 'sum', stamm: '', muster: 'esse', de: ['sein'], tr: 'olmak' },
  { id: 'posse', wort: 'posse', info: 'possum', stamm: '', muster: 'posse', de: ['können'], tr: '-ebilmek' },
];

/** Der Lernstand wird je Tempus gefuehrt, deshalb braucht jede Zeit eigene ids. @param {string} tempus */
const eintraege = (tempus) => [...REGELMAESSIG, ...UNREGELMAESSIG].map((verb) => ({ ...verb, id: `${tempus}-${verb.id}` }));

const PRAESENS_MERKSATZ = 'Personalendungen: -ō, -s, -t, -mus, -tis, -nt.';
const IMPERFEKT_MERKSATZ = 'Stamm + -ba- + Personalendung: -m, -s, -t, -mus, -tis, -nt.';
const IMPERFEKT_BINDEVOKAL = 'Nach -i- oder einem Konsonanten heißt das Zeichen -ēba-.';

/** @type {import('../../js/core/types.js').Topic} */
export const praesens = {
  id: 'praesens',
  titel: 'Verben: Präsens',
  tempus: 'Präsens',
  gegenstueck: 'imperfekt',
  basis: '',
  slots: PRAESENS_SLOTS,
  uebungen: ['bilden', 'bestimmen'],
  muster: {
    a: {
      ...KONJUGATIONEN.a,
      merksatz: PRAESENS_MERKSATZ,
      endungen: e('ō ās at āmus ātis ant'),
      fallen: { '3-sg': ['et'], '3-pl': ['unt'] },
    },
    e: {
      ...KONJUGATIONEN.e,
      merksatz: PRAESENS_MERKSATZ,
      endungen: e('eō ēs et ēmus ētis ent'),
      fallen: { '1-sg': ['ō'], '3-pl': ['unt'] },
    },
    i: {
      ...KONJUGATIONEN.i,
      merksatz: PRAESENS_MERKSATZ,
      endungen: e('iō īs it īmus ītis iunt'),
      fallen: { '1-sg': ['ō'], '3-pl': ['int', 'unt'] },
      hinweise: { '3-pl': 'In der 3. Person Plural steht -iunt.' },
    },
    kons: {
      ...KONJUGATIONEN.kons,
      merksatz: PRAESENS_MERKSATZ,
      endungen: e('ō is it imus itis unt'),
      fallen: { '1-sg': ['iō'], '3-sg': ['et'], '3-pl': ['ent', 'iunt'], '1-pl': ['ēmus'] },
      hinweise: { '3-pl': 'In der 3. Person Plural steht -unt.' },
    },
    misch: {
      ...KONJUGATIONEN.misch,
      merksatz: PRAESENS_MERKSATZ,
      endungen: e('iō is it imus itis iunt'),
      fallen: { '1-sg': ['ō'], '3-pl': ['unt', 'ent'] },
      hinweise: {
        '1-sg': 'Gemischte Konjugation: 1. Person Singular auf -iō.',
        '3-pl': 'Gemischte Konjugation: 3. Person Plural auf -iunt.',
      },
    },
    esse: {
      titel: 'esse und posse',
      merksatz: 'esse ist unregelmäßig: sum, es, est, sumus, estis, sunt.',
      endungen: e('sum es est sumus estis sunt'),
    },
    posse: {
      titel: 'esse und posse',
      merksatz: 'posse: pot- vor Vokal, pos- vor s, dazu die Form von esse.',
      endungen: e('possum potes potest possumus potestis possunt'),
    },
  },
  eintraege: eintraege('prs'),
};

/** @type {import('../../js/core/types.js').Topic} */
export const imperfekt = {
  id: 'imperfekt',
  titel: 'Verben: Imperfekt',
  tempus: 'Imperfekt',
  gegenstueck: 'praesens',
  basis: '',
  slots: IMPERFEKT_SLOTS,
  uebungen: ['bilden', 'bestimmen'],
  muster: {
    a: {
      ...KONJUGATIONEN.a,
      merksatz: IMPERFEKT_MERKSATZ,
      endungen: e('ābam ābās ābat ābāmus ābātis ābant'),
      fallen: { '1-sg': ['ābō', 'ēbam'], '2-sg': ['ēbās'], '3-sg': ['ēbat', 'at'], '1-pl': ['ēbāmus', 'āmus'], '2-pl': ['ēbātis'], '3-pl': ['ēbant', 'ant'] },
      hinweise: { '1-sg': 'Im Imperfekt endet die 1. Person Singular auf -m, nicht auf -ō.' },
    },
    e: {
      ...KONJUGATIONEN.e,
      merksatz: IMPERFEKT_MERKSATZ,
      endungen: e('ēbam ēbās ēbat ēbāmus ēbātis ēbant'),
      fallen: { '1-sg': ['ēbō', 'ābam', 'eō'], '2-sg': ['ābās'], '3-sg': ['ābat', 'et'], '1-pl': ['ābāmus', 'ēmus'], '2-pl': ['ābātis'], '3-pl': ['ābant', 'ent'] },
      hinweise: { '1-sg': 'Im Imperfekt endet die 1. Person Singular auf -m, nicht auf -ō.' },
    },
    i: {
      ...KONJUGATIONEN.i,
      merksatz: `${IMPERFEKT_MERKSATZ} ${IMPERFEKT_BINDEVOKAL}`,
      endungen: e('iēbam iēbās iēbat iēbāmus iēbātis iēbant'),
      fallen: { '1-sg': ['ībam'], '2-sg': ['ībās'], '3-sg': ['ībat', 'it'], '1-pl': ['ībāmus'], '2-pl': ['ībātis'], '3-pl': ['ībant', 'iunt'] },
      hinweise: {
        '1-sg': IMPERFEKT_BINDEVOKAL,
        '3-sg': IMPERFEKT_BINDEVOKAL,
        '3-pl': IMPERFEKT_BINDEVOKAL,
      },
    },
    kons: {
      ...KONJUGATIONEN.kons,
      merksatz: `${IMPERFEKT_MERKSATZ} ${IMPERFEKT_BINDEVOKAL}`,
      endungen: e('ēbam ēbās ēbat ēbāmus ēbātis ēbant'),
      fallen: { '1-sg': ['ābam'], '2-sg': ['ābās'], '3-sg': ['ābat', 'it'], '1-pl': ['ābāmus', 'imus'], '2-pl': ['ābātis'], '3-pl': ['ābant', 'unt'] },
    },
    misch: {
      ...KONJUGATIONEN.misch,
      merksatz: `${IMPERFEKT_MERKSATZ} ${IMPERFEKT_BINDEVOKAL}`,
      endungen: e('iēbam iēbās iēbat iēbāmus iēbātis iēbant'),
      fallen: { '1-sg': ['ēbam'], '2-sg': ['ēbās'], '3-sg': ['ēbat', 'it'], '1-pl': ['ēbāmus'], '2-pl': ['ēbātis'], '3-pl': ['ēbant', 'iunt'] },
      hinweise: { '1-sg': 'Gemischte Konjugation: -i- bleibt vor -ēba- stehen.' },
    },
    esse: {
      titel: 'esse und posse',
      merksatz: 'esse im Imperfekt: era- und Personalendung.',
      endungen: e('eram erās erat erāmus erātis erant'),
      fallen: { '3-sg': ['est'], '3-pl': ['sunt'] },
    },
    posse: {
      titel: 'esse und posse',
      merksatz: 'posse im Imperfekt: pot- und die Form von esse.',
      endungen: e('poteram poterās poterat poterāmus poterātis poterant'),
      fallen: { '3-sg': ['potest'], '3-pl': ['possunt'], '1-sg': ['posseram'] },
    },
  },
  eintraege: eintraege('impf'),
};
