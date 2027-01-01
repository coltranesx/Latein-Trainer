/** @typedef {'correct' | 'wrong' | 'finish'} SoundName */

/** Notes as [frequency in Hz, start in s, duration in s]. @type {Record<SoundName, number[][]>} */
const MELODIES = {
  correct: [
    [659, 0, 0.12],
    [880, 0.1, 0.18],
  ],
  wrong: [
    [233, 0, 0.16],
    [196, 0.14, 0.24],
  ],
  finish: [
    [523, 0, 0.14],
    [659, 0.13, 0.14],
    [784, 0.26, 0.3],
  ],
};
const VOLUME = 0.12;
const SILENCE = 0.0001;
const ATTACK_S = 0.01;

/**
 * Synthesizes short effects, so no audio files are needed.
 * @param {() => boolean} isOn
 */
export function createSound(isOn) {
  /** @type {AudioContext | null} */
  let audio = null;

  /** @param {AudioContext} context @param {number[]} note */
  function playNote(context, [frequency, offset, duration]) {
    const start = context.currentTime + offset;
    const oscillator = new OscillatorNode(context, { type: 'triangle', frequency });
    const gain = new GainNode(context, { gain: SILENCE });
    gain.gain.exponentialRampToValueAtTime(VOLUME, start + ATTACK_S);
    gain.gain.exponentialRampToValueAtTime(SILENCE, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  return {
    /** @param {SoundName} name */
    play(name) {
      if (!isOn() || typeof AudioContext === 'undefined') return;
      const context = (audio ??= new AudioContext());
      context
        .resume()
        .then(() => MELODIES[name].forEach((note) => playNote(context, note)))
        .catch((error) => console.warn('Sound is not available', error));
    },
  };
}
