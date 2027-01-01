/** @import { Random } from '../core/types.js' */
import { el } from './dom.js';

const PIECES = 48;
const PIECE_CLASSES = [
  'confetti__piece',
  'confetti__piece confetti__piece--success',
  'confetti__piece confetti__piece--warning',
  'confetti__piece confetti__piece--accent',
];
const MAX_DELAY_MS = 600;

/** Decorative falling pieces; skipped when the user prefers reduced motion. @param {Random} random */
export function celebrate(random) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pieces = Array.from({ length: PIECES }, (_, i) => {
    const piece = el('span', { class: PIECE_CLASSES[i % PIECE_CLASSES.length] });
    piece.style.setProperty('--left', `${random() * 100}%`);
    piece.style.setProperty('--delay', `${random() * MAX_DELAY_MS}ms`);
    piece.style.setProperty('--turn', `${random() * 720 - 360}deg`);
    return piece;
  });
  const layer = el('div', { class: 'confetti', attrs: { 'aria-hidden': 'true' } }, pieces);
  document.body.append(layer);
  const falls = layer.getAnimations({ subtree: true }).map(({ finished }) => finished);
  Promise.allSettled(falls).then(() => layer.remove());
}
