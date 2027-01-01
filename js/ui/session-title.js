/** @import { Content } from '../modes/content.js' */
/** @import { SessionSpec } from '../modes/session.js' */
import { t } from '../texts.js';

/** Lessons are numbered; the review unit already says what it is. @param {{ id: string, titel: string }} lektion */
export const lessonLabel = ({ id, titel }) => (/^\d+$/.test(id) ? t('lesson', { id }) : titel);

/** @param {SessionSpec} spec @param {Content} content */
export function sessionTitle(spec, content) {
  switch (spec.kind) {
    case 'heute':
      return t('today');
    case 'gemischt':
      return t('mixed');
    case 'formen':
      return `${t('forms')}: ${content.topic(spec.thema).titel}`;
    case 'wortschatz':
      return `${lessonLabel(content.lektion(spec.lektion))}: ${t('vocabulary')}`;
    case 'uebersetzung':
      return `${lessonLabel(content.lektion(spec.lektion))}: ${t('translation')}`;
    case 'grammatik': {
      const section = content.grammar(spec.lektion, spec.abschnitt);
      return `${lessonLabel(content.lektion(spec.lektion))}: ${section.titel}`;
    }
  }
}
