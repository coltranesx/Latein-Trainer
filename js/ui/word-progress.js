/** @import { Lektion, Progress } from '../core/types.js' */
import { countStates } from '../core/progress.js';
import { t } from '../texts.js';
import { progressBar } from './components/status.js';

/** How many words of a lesson are secure. @param {Lektion} lektion @param {Progress} progress */
export function wordProgress({ wortschatz = [] }, progress) {
  const total = wortschatz.length;
  const { secure, started } = countStates(
    progress,
    wortschatz.map(({ id }) => id),
  );
  const label = t(started > 0 ? 'startedCount' : 'secureCount', { secure, started, total });
  return progressBar({ label, value: secure, max: total });
}
