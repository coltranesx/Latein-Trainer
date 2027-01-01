import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { COLORS, PADDINGS, SPACES, TEXT_ROLES } from '../../js/ui/style-tokens.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const withoutComments = (/** @type {string} */ source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
const read = (/** @type {string} */ path) => withoutComments(readFileSync(ROOT + path, 'utf8'));
/** @param {string} folder @param {string} extension */
const filesIn = (folder, extension) =>
  readdirSync(ROOT + folder, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith(extension))
    .map((name) => `${folder}/${name}`);

const linked = [...read('index.html').matchAll(/href="(css\/[^"]+)"/g)].map((match) => match[1]);
const tokens = read('css/tokens.css');
const rules = linked
  .filter((file) => file !== 'css/tokens.css')
  .map((file) => ({ file, css: read(file) }));
const scripts = filesIn('js/ui', '.js').map(read);

const literalsIn = (/** @type {string} */ source) =>
  [...source.matchAll(/'([^'\n]*)'/g)].map((match) => match[1]);
const wordsIn = (/** @type {string[]} */ texts) =>
  new Set(texts.flatMap((text) => text.split(/\s+/)).filter(Boolean));
const definedClasses = new Set(
  rules.flatMap(({ css }) => [...css.matchAll(/\.([a-z][\w-]*)/g)].map((match) => match[1])),
);
const definedTokens = [...tokens.matchAll(/^\s*--([\w-]+):/gm)].map((match) => match[1]);

test('the page links every style sheet', () => {
  assert.deepEqual([...linked].sort(), filesIn('css', '.css').sort());
});

/** Classes are written out in class props, in maps named ..._CLASS and in classList calls. */
const usedClasses = wordsIn(
  scripts.flatMap((source) =>
    [
      ...source.matchAll(/\bclass: ([^,}\n]*)/g),
      ...source.matchAll(/_CLASS(?:ES)? = ([{[][^}\]]*)/g),
      ...source.matchAll(/classList\.\w+\(('[^']*')/g),
      ...source.matchAll(/setAttribute\('class', ([^)]*)/g),
    ].flatMap((match) => literalsIn(match[1])),
  ),
);

test('every style is used, and every class has a style', () => {
  assert.deepEqual([...usedClasses].sort(), [...definedClasses].sort());
});

test('every token exists and is used', () => {
  const sources = [tokens, ...rules.map(({ css }) => css)].join('\n');
  const used = new Set([...sources.matchAll(/var\(--([\w-]+)/g)].map((match) => match[1]));
  // Set by scripts on single elements.
  const local = new Set(['remaining', 'left', 'delay', 'turn', 'sample']);
  assert.deepEqual(
    [...used].filter((name) => !definedTokens.includes(name) && !local.has(name)),
    [],
  );
  assert.deepEqual(
    definedTokens.filter((name) => !used.has(name)),
    [],
  );
});

const VALUE = {
  color: /^(var\(--(color-[\w-]+|sample)\)|none|transparent|inherit|currentcolor)$/,
  /** Width, style and colour of a line; widths and shadows come from tokens, too. */
  line: /^(0|none|var\(--[\w-]+\) (solid|dashed) (var\(--(color-[\w-]+|sample)\)|transparent))$/,
  space: /^var\(--space-\d\)$/,
};
/** Allowed values by property; the first match counts. @type {[RegExp, RegExp][]} */
const VALUE_RULES = [
  [/^font$/, /^(inherit|var\(--(font-[\w-]+|sample)\))$/],
  [/^(font-(?!variant)[\w-]+|line-height)$/, /^never$/],
  [/^padding$/, /^(0|var\(--(padding-[\w-]+|sample)\))$/],
  [/^padding-/, VALUE.space],
  [/^(color|background|fill|stroke|[\w-]+-color)$/, VALUE.color],
  [/^background-/, /^never$/],
  [/^border-radius$/, /^var\(--radius-\w+\)$/],
  [/^(border|border-(top|right|bottom|left)|outline)$/, VALUE.line],
  [/^(box|text)-shadow$/, /^(none|var\(--shadow-[\w-]+\))$/],
  [/^filter$/, /^brightness\(var\(--[\w-]+\)\)$/],
  [/^opacity$/, /^var\(--[\w-]+\)$/],
];
/** Numbers may only carry these units; the falling confetti is measured against the window. */
const UNITS = new Set(['fr', 'dvh']);

test('colours, type, padding and measures come from tokens', () => {
  for (const { file, css } of rules) {
    const checked = css.replace(/\.visually-hidden \{[^}]*\}/, '');
    for (const [, property, text] of checked.matchAll(/[\s{;](-{0,2}[a-z][\w-]*):\s*([^;{}]+);/g)) {
      const value = text.replace(/\s+/g, ' ');
      const allowed = VALUE_RULES.find(([name]) => name.test(property))?.[1];
      if (allowed) assert.match(value, allowed, `${file}: ${property}`);
      const literal = value.replace(/var\([^)]*\)/g, '');
      for (const [, unit] of literal.matchAll(/(?<![\w-])[\d.]+([a-z]+)\b/gi)) {
        assert.ok(UNITS.has(unit), `${file}: ${property}: ${value}`);
      }
    }
  }
});

test('the sample page shows every token of its kinds', () => {
  const defined = (/** @type {string} */ kind) => [
    ...new Set(definedTokens.filter((name) => name.startsWith(`${kind}-`))),
  ];
  assert.deepEqual(COLORS, defined('color'));
  assert.deepEqual(TEXT_ROLES, defined('font'));
  assert.deepEqual(PADDINGS, defined('padding'));
  assert.deepEqual(SPACES, defined('space'));
});
