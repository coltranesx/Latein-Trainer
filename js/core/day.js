const DAY_MS = 86_400_000;

/**
 * Number of the local calendar day. Two dates on the same day give the same number, and the next
 * day is always one more, also when the clocks change.
 * @param {Date} date
 */
export const dayNumber = (date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
