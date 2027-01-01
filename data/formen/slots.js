const KASUS = [
  ['nom', 'Nom.', 'Nominativ'],
  ['gen', 'Gen.', 'Genitiv'],
  ['dat', 'Dat.', 'Dativ'],
  ['akk', 'Akk.', 'Akkusativ'],
  ['abl', 'Abl.', 'Ablativ'],
];
const NUMERUS = [
  ['sg', 'Sg.', 'Singular'],
  ['pl', 'Pl.', 'Plural'],
];
const GENERA = ['m', 'f', 'n'];
const PERSONEN = ['1', '2', '3'];

/** Zehn Formen eines Substantivs: nom-sg ... abl-pl */
export const SUBSTANTIV_SLOTS = NUMERUS.flatMap(([num, numKurz, numLang]) =>
  KASUS.map(([kasus, kurz, lang]) => ({
    id: `${kasus}-${num}`,
    base: `${kurz} ${numKurz}`,
    name: `${lang} ${numLang}`,
  })),
);

/** Dreissig Formen eines Adjektivs oder Pronomens: nom-sg-m ... abl-pl-n */
export const GENUS_SLOTS = SUBSTANTIV_SLOTS.flatMap((slot) => GENERA.map((genus) => ({ ...slot, id: `${slot.id}-${genus}`, genus })));

/** Sechs Personalformen: 1-sg ... 3-pl. Die Zeit steht im Namen, damit die Aufgabe eindeutig ist. @param {string} tempus */
export const personSlots = (tempus) =>
  NUMERUS.flatMap(([num, kurz, lang]) =>
    PERSONEN.map((person) => ({
      id: `${person}-${num}`,
      base: `${person}. Ps. ${kurz}`,
      name: `${person}. Person ${lang} ${tempus}`,
    })),
  );

/**
 * Baut die Endungstabelle aus einer Zeile in der Reihenfolge der Slots.
 * "-" steht fuer die leere Endung.
 * @param {readonly { id: string }[]} slots
 * @param {string} zeile
 * @returns {Record<string, string>}
 */
export function endungen(slots, zeile) {
  const werte = zeile.trim().split(/\s+/);
  if (werte.length !== slots.length) {
    throw new Error(`${slots.length} Endungen erwartet, ${werte.length} erhalten: ${zeile}`);
  }
  return Object.fromEntries(slots.map(({ id }, i) => [id, werte[i] === '-' ? '' : werte[i]]));
}
