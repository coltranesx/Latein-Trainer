import { begriffe } from '../data/begriffe.js';
import { formen } from '../data/formen/index.js';
import { lektionen } from '../data/lektionen/index.js';
import { dayNumber } from './core/day.js';
import { createRandom } from './core/random.js';
import { createContent } from './modes/content.js';
import { startApp } from './ui/app.js';
import { createStorage } from './ui/storage.js';

const root = document.getElementById('app');
if (!root) throw new Error('Element #app is missing in index.html');

startApp({
  root,
  content: createContent({ lektionen, formen, begriffe }),
  storage: createStorage(() => localStorage),
  random: createRandom(crypto.getRandomValues(new Uint32Array(1))[0]),
  now: () => performance.now(),
  today: () => dayNumber(new Date()),
});
