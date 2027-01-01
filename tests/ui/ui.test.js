import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { begriffe } from '../../data/begriffe.js';
import { formen } from '../../data/formen/index.js';
import { lektionen } from '../../data/lektionen/index.js';
import { OPTION_COUNT } from '../../js/core/choices.js';
import { createRandom } from '../../js/core/random.js';
import { PASSES_PER_ROUND } from '../../js/core/round.js';
import { createContent } from '../../js/modes/content.js';
import { buildSession } from '../../js/modes/session.js';
import { gameRules, resolveText } from '../../js/texts.js';
import { keepEndings } from '../../js/ui/dom.js';
import { parentRoute, parseRoute, toHash } from '../../js/ui/routes.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (/** @type {string} */ path) => readFileSync(ROOT + path, 'utf8');

test('addresses survive a round trip', () => {
  /** @type {import('../../js/ui/routes.js').Route[]} */
  const routes = [
    { name: 'start' },
    { name: 'lektion', id: '6-10' },
    { name: 'grammatik', lektion: '10', abschnitt: 'vis' },
    { name: 'gemischt' },
    { name: 'begriffe' },
    { name: 'stil' },
    { name: 'formen' },
    { name: 'formenwahl', thema: 'nomen' },
    { name: 'ueben', spec: { kind: 'wortschatz', lektion: '9' } },
    { name: 'ueben', spec: { kind: 'gemischt', lektionen: ['1', '2'] } },
    { name: 'ueben', spec: { kind: 'grammatik', lektion: '10', abschnitt: 'vis' } },
    { name: 'ueben', spec: { kind: 'heute' } },
    ...[true, false].map(
      (nurBekannte) =>
        /** @type {const} */ ({
          name: 'ueben',
          spec: { kind: 'formen', thema: 'nomen', muster: ['a', 'o-m'], nurBekannte },
        }),
    ),
  ];
  for (const route of routes) {
    assert.deepEqual(parseRoute(toHash(route)), route);
  }
  for (const hash of ['#/quatsch', '#/ueben', '#/ueben/formen/nomen', '#/lektion/%E0%A4%A']) {
    assert.equal(parseRoute(hash), null, hash);
  }
});

test('the hyphen of an ending does not break, other hyphens may', () => {
  const text = 'Endung -em oder (-ium), a-Konjugation, 5 - 3';
  assert.equal(keepEndings(text), 'Endung \u2011em oder (\u2011ium), a-Konjugation, 5 - 3');
});

test('the back link leads to the page above', () => {
  const parents = {
    '#/formen/nomen': '#/formen',
    '#/lektion/10': '#/',
    '#/grammatik/10/vis': '#/lektion/10',
    '#/ueben/heute': '#/',
    '#/ueben/gemischt/1,2': '#/gemischt',
    '#/ueben/formen/nomen/a': '#/formen',
    '#/ueben/wortschatz/9': '#/lektion/9',
    '#/ueben/grammatik/10/vis': '#/lektion/10',
  };
  for (const [hash, parent] of Object.entries(parents)) {
    const route = parseRoute(hash) ?? assert.fail(hash);
    assert.equal(toHash(parentRoute(route)), parent, hash);
  }
});

test('the rules quote the real numbers', () => {
  const params = new Proxy({}, { has: () => true, get: (_, name) => `<${String(name)}>` });
  const rules = gameRules(params).join(' ');
  const written = [...rules.matchAll(/\d+/g)].map(([number]) => number);
  assert.deepEqual(written, ['1', String(OPTION_COUNT)], 'Tastatur: Mit 1 bis 4');
  assert.match(rules, /Einmal pro Runde/);
  assert.equal(PASSES_PER_ROUND, 1);
});

test('every question text can be resolved', () => {
  const content = createContent({ lektionen, formen, begriffe });
  const context = {
    content,
    progress: {},
    today: 1,
    random: createRandom(3),
    isTimed: true,
    isRecallOn: true,
  };
  const specs = [
    ...lektionen.flatMap(({ id, grammatik = [], uebersetzung }) => [
      ...grammatik.map(
        (s) => /** @type {const} */ ({ kind: 'grammatik', lektion: id, abschnitt: s.id }),
      ),
      ...(uebersetzung ? [/** @type {const} */ ({ kind: 'uebersetzung', lektion: id })] : []),
    ]),
    /** @type {const} */ ({ kind: 'wortschatz', lektion: '1' }),
    ...formen.map(
      ({ id, muster }) =>
        /** @type {const} */ ({
          kind: 'formen',
          thema: id,
          muster: Object.keys(muster),
          nurBekannte: false,
        }),
    ),
  ];
  for (const question of specs.flatMap((spec) => buildSession(spec, context))) {
    const options = question.kind === 'choice' ? question.options : [];
    const notes = options.flatMap(({ note }) => (note ? [note] : []));
    for (const ref of [question.prompt, ...question.explanation, ...notes]) {
      assert.ok(resolveText(ref));
    }
  }
});

/** @param {string} block */
const parseTokens = (block) =>
  Object.fromEntries(
    [...block.matchAll(/--(color-[\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
  );

/** Relative luminance, WCAG 2.2 @param {string} hex */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** @param {string} a @param {string} b */
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const TEXT_PAIRS = ['bg', 'surface', 'surface-raised'].flatMap((background) =>
  ['text', 'text-muted', 'primary', 'success', 'danger', 'accent'].map((text) => [
    text,
    background,
  ]),
);
const ON_PAIRS = ['primary', 'option', 'success', 'danger'].map((c) => [`on-${c}`, c]);
const SHAPE_PAIRS = [
  ['border', 'surface'],
  ['border', 'bg'],
  ['focus', 'surface'],
  ['focus', 'bg'],
  ['warning', 'surface'],
];

test('colours reach WCAG AA in both themes', () => {
  const [light, dark] = read('css/tokens.css').split("[data-theme='dark']").map(parseTokens);
  for (const [theme, tokens] of Object.entries({ light, dark })) {
    const check = (/** @type {string[]} */ [a, b], /** @type {number} */ minimum) => {
      const ratio = contrast(tokens[`color-${a}`], tokens[`color-${b}`]);
      assert.ok(ratio >= minimum, `${theme}: ${a} / ${b} = ${ratio.toFixed(2)}`);
    };
    for (const pair of [...TEXT_PAIRS, ...ON_PAIRS]) check(pair, 4.5);
    for (const pair of SHAPE_PAIRS) check(pair, 3);
  }
});

test('colours live only in tokens.css and source uses straight quotes', () => {
  const components = readdirSync(`${ROOT}css/components`).map((name) => `css/components/${name}`);
  for (const file of ['css/base.css', ...components]) {
    assert.doesNotMatch(read(file), /#[0-9a-f]{3,8}\b|rgb\(/i, file);
  }
  const files = ['js', 'data', 'css', 'tests'].flatMap((folder) =>
    readdirSync(ROOT + folder, { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.(js|css)$/.test(name))
      .map((name) => `${folder}/${name}`),
  );
  for (const file of files) assert.doesNotMatch(read(file), /[\u2018-\u201f]/, file);
});
