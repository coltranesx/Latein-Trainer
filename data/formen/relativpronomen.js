import { GENUS_SLOTS, endungen } from './slots.js';

const GENITIV = 'Im Genitiv Singular heißt es für alle Genera cuius.';
const DATIV = 'Im Dativ Singular heißt es für alle Genera cui.';

/** @type {import('../../js/core/types.js').Topic} */
export const relativpronomen = {
  id: 'relativpronomen',
  titel: 'Relativpronomen',
  basis: 'nom-sg-m',
  slots: GENUS_SLOTS,
  uebungen: ['bilden', 'bestimmen'],
  muster: {
    qui: {
      titel: 'Relativpronomen',
      merksatz: 'Genus und Numerus richten sich nach dem Bezugswort, der Kasus nach dem Relativsatz.',
      endungen: endungen(
        GENUS_SLOTS,
        `quī quae quod  cuius cuius cuius  cui cui cui  quem quam quod  quō quā quō
         quī quae quae  quōrum quārum quōrum  quibus quibus quibus  quōs quās quae  quibus quibus quibus`,
      ),
      fallen: { 'dat-sg-m': ['quō'] },
      hinweise: {
        'gen-sg-m': GENITIV,
        'gen-sg-f': GENITIV,
        'gen-sg-n': GENITIV,
        'dat-sg-m': DATIV,
        'dat-sg-f': DATIV,
        'dat-sg-n': DATIV,
      },
    },
  },
  eintraege: [
    {
      id: 'rel-qui',
      wort: 'quī',
      info: 'quae, quod',
      stamm: '',
      muster: 'qui',
      de: ['der, die, das', 'welcher'],
      tr: '-en / -an, -diği (ilgi zamiri)',
    },
  ],
};
