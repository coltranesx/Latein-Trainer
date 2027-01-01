import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStorage } from '../../js/ui/storage.js';
import { createFakeBackend } from './fake-storage.js';

const item = { level: 2, due: 9, isRecalled: true };

test('everything that is stored is there after a reload', () => {
  const backend = createFakeBackend();
  const before = createStorage(() => backend);
  before.updateSettings({ isTimed: true, theme: 'dark' });
  before.saveItem('1-amica', item);
  before.saveLastSession('#/ueben/wortschatz/1');
  before.saveSelection('nomen', ['a', 'o-m']);

  const after = createStorage(() => backend);
  assert.deepEqual(after.settings(), {
    theme: 'dark',
    isSoundOn: true,
    isTimed: true,
    isRecallOn: true,
  });
  assert.deepEqual(after.progress(), { '1-amica': item });
  assert.equal(after.lastSession(), '#/ueben/wortschatz/1');
  assert.deepEqual(after.selection('nomen'), ['a', 'o-m']);
  assert.equal(after.selection('verben'), null);
  assert.equal(after.isPersistent(), true);
});

test('a first visit is light, the theme of the device remains a choice', () => {
  const storage = createStorage(createFakeBackend);
  assert.equal(storage.settings().theme, 'light');
  const backend = createFakeBackend();
  createStorage(() => backend).updateSettings({ theme: 'system' });
  assert.equal(createStorage(() => backend).settings().theme, 'system');
});

test('the names of the stored values stay as they are, or learners lose their progress', () => {
  const backend = createFakeBackend();
  const storage = createStorage(() => backend);
  storage.updateSettings({});
  storage.saveItem('x', item);
  storage.saveLastSession('#/');
  storage.saveSelection('nomen', []);
  const names = Array.from({ length: backend.length }, (_, index) => backend.key(index));
  assert.deepEqual(names.sort(), [
    'latein-trainer:last-session',
    'latein-trainer:progress',
    'latein-trainer:selections',
    'latein-trainer:settings',
  ]);
});

test('two tabs do not overwrite the progress of each other', () => {
  const backend = createFakeBackend();
  const [first, second] = [createStorage(() => backend), createStorage(() => backend)];
  first.saveItem('a', item);
  second.saveItem('b', item);
  first.saveItem('c', item);
  assert.deepEqual(Object.keys(second.progress()).sort(), ['a', 'b', 'c']);
  first.updateSettings({ isTimed: true });
  second.updateSettings({ isSoundOn: false });
  assert.equal(first.settings().isTimed, true);
  assert.equal(first.settings().isSoundOn, false);
});

test('blocked storage: values stay in memory for this visit', (context) => {
  const warn = context.mock.method(console, 'warn', () => {});
  const storage = createStorage(() => {
    throw new Error('blocked');
  });
  storage.updateSettings({ isTimed: true });
  storage.saveItem('a', item);
  storage.saveItem('b', item);
  assert.equal(storage.settings().isTimed, true);
  assert.deepEqual(Object.keys(storage.progress()), ['a', 'b']);
  assert.equal(storage.isPersistent(), false);
  assert.equal(warn.mock.callCount(), 1);
});

test('a broken value is dropped, and storing still works', (context) => {
  context.mock.method(console, 'warn', () => {});
  const backend = createFakeBackend();
  backend.setItem('latein-trainer:progress', '{broken');
  backend.setItem('latein-trainer:selections', '{"nomen":"a"}');
  const storage = createStorage(() => backend);
  assert.deepEqual(storage.progress(), {});
  assert.equal(storage.selection('nomen'), null);
  storage.saveItem('a', item);
  assert.equal(storage.isPersistent(), true);
  assert.deepEqual(createStorage(() => backend).progress(), { a: item });
});
