import { SUBSTANTIV_SLOTS, endungen } from './slots.js';

/** @type {import('../../js/core/types.js').Topic} */
export const vis = {
  id: 'vis',
  titel: 'vīs',
  basis: 'nom-sg',
  slots: SUBSTANTIV_SLOTS,
  uebungen: ['bilden', 'bestimmen'],
  muster: {
    vis: {
      titel: 'vīs',
      merksatz: 'Im Singular gibt es nur vīs, vim und vī. Der Plural hat den Stamm vīr-.',
      endungen: endungen(SUBSTANTIV_SLOTS, 'īs - - im ī  īrēs īrium īribus īrēs īribus'),
      fallen: {
        'nom-pl': ['irī'],
        'gen-pl': ['irōrum'],
        'dat-pl': ['irīs'],
        'akk-pl': ['irōs'],
        'abl-pl': ['irīs'],
      },
      hinweise: {
        'nom-pl': 'Nicht verwechseln: vīrēs (Kräfte) und virī (Männer).',
        'gen-pl': 'Nicht verwechseln: vīrium (der Kräfte) und virōrum (der Männer).',
        'dat-pl': 'Nicht verwechseln: vīribus (Kräfte) und virīs (Männer).',
        'akk-pl': 'Nicht verwechseln: vīrēs (Kräfte) und virōs (Männer).',
        'abl-pl': 'Nicht verwechseln: vīribus (Kräfte) und virīs (Männer).',
      },
    },
  },
  eintraege: [{ id: 'vis', wort: 'vīs', info: 'f.', stamm: 'v', muster: 'vis', genus: 'f', de: ['Kraft', 'Gewalt'], tr: 'Kuvvet, şiddet', fehlend: ['gen-sg', 'dat-sg'] }],
};
