const MACRON = /\u0304/g;

/** "amīcā" -> "amica". School texts are printed without length marks. @param {string} text */
export const withoutLengthMarks = (text) =>
  text.normalize('NFD').replace(MACRON, '').normalize('NFC');

/**
 * Keeps the first of all forms that differ only in length marks ("amīca", "amīcā").
 * @param {Iterable<string>} forms
 */
export function uniqueWithoutLengthMarks(forms) {
  /** @type {Map<string, string>} */
  const byPlain = new Map();
  for (const form of forms) {
    const plain = withoutLengthMarks(form);
    if (!byPlain.has(plain)) byPlain.set(plain, form);
  }
  return [...byPlain.values()];
}
