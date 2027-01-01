import js from '@eslint/js';
import globals from 'globals';

/**
 * Forbids imports that point against the dependency direction main -> ui -> modes -> core.
 * @param {string[]} layers
 * @param {string[]} [siblings]  modules of the same folder
 */
const forbidImports = (layers, siblings = []) => ({
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: layers.map((layer) => `**/${layer}`),
          message: 'Abhaengigkeitsrichtung: main -> ui -> modes -> core',
        },
        ...(siblings.length === 0
          ? []
          : [{ group: siblings, message: 'Gemeinsames gehoert in ein Modul in js/ui' }]),
      ],
    },
  ],
});

/** Classes that only the shared components in js/ui/components may use. */
const OWNED = String.raw`(^|\s)(btn|card|panel|toggle|details|table|fieldset|badge)(-icon|--[\w-]*|__[\w-]*)?(?=\s|$)`;

const syntaxRule = (/** @type {string[]} */ selectors, /** @type {string} */ message) =>
  selectors.map((selector) => ({ selector, message }));

const NO_BUILT_CLASS = syntaxRule(
  [
    "Property[key.name='class'] TemplateLiteral",
    "CallExpression[callee.object.property.name='classList'] TemplateLiteral",
  ],
  'Klassennamen ausschreiben, damit der Test sie findet',
);
const NO_OWNED_CLASS = syntaxRule(
  [
    `Literal[value=/${OWNED}/]:not(Property[key.name='type'] > Literal)`,
    `TemplateElement[value.raw=/${OWNED}/]`,
  ],
  'Baustein aus js/ui/components verwenden',
);

export default [
  { ignores: ['node_modules/', 'quellen/'] },
  js.configs.recommended,
  {
    linterOptions: { noInlineConfig: true },
    languageOptions: { ecmaVersion: 2023, sourceType: 'module' },
    rules: {
      'max-lines': ['error', 400],
      'max-lines-per-function': ['error', 80],
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'max-params': ['error', 7],
      'no-warning-comments': [
        'error',
        { terms: ['@ts-ignore', '@ts-nocheck', '@ts-expect-error'] },
      ],
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error',
    },
  },
  { files: ['js/main.js', 'js/ui/**'], languageOptions: { globals: globals.browser } },
  {
    files: ['js/core/**', 'js/modes/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Zufall kommt als Parameter' },
        { object: 'Date', property: 'now', message: 'Die Uhr kommt als Parameter' },
      ],
      'no-restricted-syntax': [
        'error',
        ...syntaxRule(
          ["NewExpression[callee.name='Date'][arguments.length=0]"],
          'Das Datum kommt als Parameter',
        ),
      ],
    },
  },
  {
    files: ['js/core/**'],
    rules: forbidImports(['modes/**', 'ui/**', 'data/**', 'texts.js', 'main.js']),
  },
  {
    files: ['js/modes/**'],
    rules: forbidImports(['ui/**', 'data/**', 'texts.js', 'main.js']),
  },
  {
    files: ['js/ui/**'],
    rules: {
      ...forbidImports(['data/**', 'main.js']),
      'no-restricted-syntax': ['error', ...NO_BUILT_CLASS, ...NO_OWNED_CLASS],
    },
  },
  {
    files: ['js/ui/screens/**'],
    rules: forbidImports(['data/**', 'main.js', 'screens/**'], ['./*']),
  },
  {
    files: ['js/ui/components/**'],
    rules: {
      ...forbidImports([
        'data/**',
        'main.js',
        'modes/**',
        'core/**',
        'screens/**',
        'interactions/**',
        'app.js',
        'routes.js',
        'storage.js',
        'texts.js',
      ]),
      'no-restricted-syntax': ['error', ...NO_BUILT_CLASS],
    },
  },
  { files: ['data/**'], rules: forbidImports(['js/**']) },
  {
    files: ['tests/**', 'scripts/**', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
    rules: { 'max-lines-per-function': 'off' },
  },
  { files: ['tests/ui/**'], languageOptions: { globals: globals.browser } },
];
