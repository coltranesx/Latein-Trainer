import { ablativ, ausreisser, befehle, gegenteile, praefixe, praepositionen, saetze } from '../aufgaben/wiederholung-06-10.js';

/** @type {import('../../js/core/types.js').Lektion} */
export default {
  id: '6-10',
  titel: 'Wiederholung 6-10',
  grammatik: [
    {
      id: 'kng',
      titel: 'Adjektiv und Substantiv (KNG)',
      regeln: ['Ein Adjektiv stimmt mit seinem Substantiv in Kasus, Numerus und Genus überein.', 'Die Endungen können verschieden aussehen: hoste ācrī, patris bonī.'],
      thema: 'adjektive',
      uebungen: ['angleichen'],
    },
    {
      id: 'praepositionen',
      titel: 'Präpositionen mit Akkusativ oder Ablativ',
      regeln: [
        'Mit Akkusativ: ad, ante, inter, per, post.',
        'Mit Ablativ: ā / ab, cum, dē, ē / ex, prō, sine.',
        'in mit Akkusativ: Wohin? in mit Ablativ: Wo?',
        'Achtung: Der Kasus ist im Deutschen oft anders. ante templum (Akkusativ) heißt vor dem Tempel (Dativ).',
      ],
      aufgaben: praepositionen,
    },
    {
      id: 'ablativ',
      titel: 'Ablativ ohne Präposition',
      regeln: [
        'Der Ablativ steht oft ohne Präposition. Im Deutschen brauchst du dann eine: mit, von, über, an.',
        'Womit? gladiō heißt mit dem Schwert.',
        'Wovon? Bei līberāre und vacāre: dolōre līberāre heißt vom Schmerz befreien.',
        'Worüber? Bei gaudēre: veste gaudēre heißt sich über die Kleidung freuen. Woran? Bei abundāre: theātrīs abundāre heißt reich an Theatern sein. Auch bei labōrāre: dolōre labōrāre heißt an Schmerzen leiden.',
      ],
      aufgaben: ablativ,
    },
    {
      id: 'befehle',
      titel: 'Befehl und Anrede',
      regeln: [
        'Imperativ: eine Person vocā, mehrere Personen vocāte.',
        'Vokativ: meist wie der Nominativ. Im Singular der o-Deklination wird -us zu -e: domine. Bei fīlius und Namen auf -ius steht -ī: fīlī.',
        'Unverändert bleiben deus und Wörter der 3. Deklination wie Venus.',
      ],
      aufgaben: befehle,
    },
    {
      id: 'praefixe',
      titel: 'Wörter mit Vorsilben',
      regeln: ['Viele Vorsilben kommen von Präpositionen: ab- weg, ad- heran, con- zusammen, dē- hinab, ex- heraus oder hinaus, in- hinein.', 're- heißt zurück. Vor Adjektiven bedeutet in- meistens un-.'],
      aufgaben: praefixe,
    },
    {
      id: 'gegenteile',
      titel: 'Gegenteile',
      regeln: ['Wiederhole bekannte Wörter in Paaren: nunc und tum, semper und numquam.'],
      aufgaben: gegenteile,
    },
    {
      id: 'ausreisser',
      titel: 'Wer tanzt aus der Reihe?',
      regeln: ['Achte auf Wortart, Kasus, Numerus, Genus und Bedeutung. Ein Wort passt nicht dazu.'],
      aufgaben: ausreisser,
    },
  ],
  uebersetzung: saetze,
};
