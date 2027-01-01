/** @import { Clock } from './types.js' */

/**
 * Pausable countdown. Holds no timer itself: the caller polls `remainingMs`, so nothing can
 * keep running in the background after the caller stops.
 * @param {number} durationMs
 * @param {Clock} now
 */
export function createCountdown(durationMs, now) {
  let remaining = durationMs;
  /** @type {number | null} */
  let startedAt = now();

  const remainingMs = () =>
    Math.max(0, startedAt === null ? remaining : remaining - (now() - startedAt));

  return {
    durationMs,
    remainingMs,
    pause() {
      remaining = remainingMs();
      startedAt = null;
    },
    resume() {
      if (startedAt === null) startedAt = now();
    },
  };
}
