/** @import { RoundEvent, RoundState } from '../../core/round.js' */
/** @import { Outcome, Question, Result } from '../../core/types.js' */
/** @import { SessionSpec } from '../../modes/session.js' */
/** @import { ScreenContext, Screen } from '../screen.js' */
/** @import { SoundName } from '../sound.js' */
import { createCountdown } from '../../core/countdown.js';
import { learnedItem } from '../../core/learning.js';
import { reduceRound, startRound, summarize } from '../../core/round.js';
import { buildSession, repeatQuestions } from '../../modes/session.js';
import { t } from '../../texts.js';
import { celebrate } from '../confetti.js';
import { button, iconButton, linkButton } from '../components/buttons.js';
import { page } from '../components/page.js';
import { panel } from '../components/surfaces.js';
import { el } from '../dom.js';
import { feedbackView, interactionFor, questionHead, tableView } from '../question-view.js';
import { sessionHash } from '../routes.js';
import { resultView } from '../result-view.js';
import { sessionTitle } from '../session-title.js';

const TICK_MS = 100;
const URGENT_MS = 5000;

/** @type {Record<Outcome, SoundName | null>} */
const SOUND = {
  correct: 'correct',
  partial: 'correct',
  wrong: 'wrong',
  timeout: 'wrong',
  unknown: null,
  passed: null,
};

/** Progress bar of the countdown. */
function timerBar() {
  const fill = el('div', { class: 'timer__fill' });
  const element = el('div', { class: 'timer', attrs: { 'aria-hidden': 'true' } }, [fill]);
  return {
    element,
    /** @param {number} remainingMs @param {number} durationMs */
    update(remainingMs, durationMs) {
      fill.style.setProperty('--remaining', String(remainingMs / durationMs));
      fill.classList.toggle('timer__fill--urgent', remainingMs <= URGENT_MS);
    },
  };
}

/** @param {RoundState} state @param {() => void} onQuit */
function headUpDisplay(state, onQuit) {
  const counter = { index: state.index + 1, total: state.questions.length };
  return el('div', { class: 'hud' }, [
    iconButton('close', t('quitRound'), onQuit),
    el('span', { text: t('questionCounter', counter) }),
    el('span', {
      text: state.scored ? `${t('points')}: ${state.score}` : t('practiceRound'),
    }),
  ]);
}

/**
 * Connects the pure round logic to the page: one render per state change, one interval while a
 * timed question is open.
 */
class RoundController {
  /** @param {ScreenContext} context @param {SessionSpec} spec @param {Question[]} questions */
  constructor(context, spec, questions) {
    this.context = context;
    this.spec = spec;
    this.element = el('div', { class: 'stack' });
    /** @type {ReturnType<typeof createCountdown> | null} */
    this.countdown = null;
    /** @type {ReturnType<typeof setInterval> | undefined} */
    this.interval = undefined;
    /** @type {RoundState} */
    this.state = startRound(questions, { scored: true });
    this.frame = this.openQuestion();
  }

  /** @param {Question[]} questions @param {boolean} scored */
  begin(questions, scored) {
    this.state = startRound(questions, { scored });
    this.frame = this.openQuestion();
  }

  isRunning() {
    return this.state.phase === 'asking' || this.state.phase === 'feedback';
  }

  /** @param {RoundEvent} event */
  send(event) {
    const before = this.state;
    this.state = reduceRound(before, event);
    if (this.state === before) return;
    if (this.state.phase === 'feedback') this.showFeedback();
    else if (this.state.phase === 'asking') this.frame = this.openQuestion();
    else if (this.state.phase === 'finished') this.showResult();
  }

  /** Replaces the page content by the current question and returns the parts that change later. */
  openQuestion() {
    const { storage, requestLeave } = this.context;
    const question = this.state.questions[this.state.index];
    const interaction = interactionFor(question, (answer) => this.send({ type: 'answer', answer }));
    const head = questionHead(question, { isTurkishShown: this.spec.kind === 'formen' });
    const { passesLeft } = this.state;
    const pass = button(t('pass', { count: passesLeft }), () => this.send({ type: 'pass' }), {
      variant: 'secondary',
      disabled: passesLeft === 0,
    });
    const timer = timerBar();
    const status = el('div', { class: 'action-bar__status', attrs: { role: 'status' } });
    const buttons = el('div', { class: 'action-bar__buttons' }, [pass]);
    const table = el('div');
    const hud = headUpDisplay(this.state, requestLeave);
    this.element.replaceChildren(
      hud,
      ...(question.timeLimitMs === null ? [] : [timer.element]),
      head,
      interaction.element,
      table,
      el('div', { class: 'action-bar' }, [status, buttons]),
    );
    this.startClock(question.timeLimitMs);
    (interaction.initialFocus ?? head.querySelector('h1'))?.focus();
    /** Kept so that a changed self-assessment replaces the first one. */
    const itemBefore = storage.progress()[question.itemId];
    return { interaction, timer, status, buttons, table, hud, itemBefore };
  }

  /** @param {number | null} timeLimitMs */
  startClock(timeLimitMs) {
    this.stopClock();
    if (timeLimitMs === null) return;
    const countdown = createCountdown(timeLimitMs, this.context.now);
    this.countdown = countdown;
    this.interval = setInterval(() => {
      const remaining = countdown.remainingMs();
      this.frame.timer.update(remaining, countdown.durationMs);
      if (remaining === 0) this.send({ type: 'timeout' });
    }, TICK_MS);
  }

  stopClock() {
    clearInterval(this.interval);
    this.countdown = null;
  }

  showFeedback() {
    this.stopClock();
    const result = this.state.results[this.state.results.length - 1];
    const { sound, content } = this.context;
    this.saveProgress();
    const soundName = SOUND[result.outcome];
    if (soundName) sound.play(soundName);
    const { interaction, status, buttons, table } = this.frame;
    interaction.reveal(result);
    const hud = headUpDisplay(this.state, this.context.requestLeave);
    this.frame.hud.replaceWith(hud);
    this.frame.hud = hud;
    status.replaceChildren(feedbackView(result));
    const forms = tableView(result.question, content);
    if (forms) table.replaceChildren(forms);
    const isLast = this.state.index === this.state.questions.length - 1;
    const next = button(t(isLast ? 'toResult' : 'next'), () => this.send({ type: 'next' }));
    buttons.replaceChildren(next, ...this.changeButton(result));
    next.focus();
  }

  saveProgress() {
    const { question } = this.state.results[this.state.results.length - 1];
    const item = learnedItem(this.state, this.frame.itemBefore, this.context.today());
    if (item) this.context.storage.saveItem(question.itemId, item);
  }

  /** Corrects a self-assessment that was tapped by mistake. @param {Result} result */
  changeButton({ question, outcome }) {
    if (question.kind !== 'recall' || outcome === 'passed') return [];
    const other = outcome === 'correct' ? 'unknown' : 'correct';
    const change = () => this.send({ type: 'revise', outcome: other });
    return [button(t('recallChange'), change, { variant: 'text' })];
  }

  showResult() {
    const { random, sound, reload, leave } = this.context;
    const { mistakes, isCelebration } = summarize(this.state);
    const view = resultView(this.state, {
      onRepeat: () => {
        const questions = mistakes.map(({ question }) => question);
        this.begin(repeatQuestions(questions, random), false);
      },
      onNewRound: reload,
      onLeave: leave,
    });
    this.element.replaceChildren(view);
    view.querySelector('h1')?.focus();
    sound.play('finish');
    if (isCelebration) celebrate(random);
  }

  /** @param {KeyboardEvent} event */
  onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || this.state.phase !== 'asking') return;
    this.frame.interaction.onKey?.(event);
  }
}

/** Shown when nothing is due today. @param {string} title @param {boolean} hasStarted @returns {Screen} */
const nothingDueScreen = (title, hasStarted) => ({
  title,
  element: page(title, [
    panel(
      [
        hasStarted && el('p', { class: 'praise', text: t('todayDone') }),
        el('p', { text: t(hasStarted ? 'todayDoneHint' : 'todayEmpty') }),
        linkButton(t('home'), '#/'),
      ],
      { tag: 'div' },
    ),
  ]),
});

/** @param {ScreenContext} context @param {SessionSpec} spec @returns {Screen} */
export function roundScreen(context, spec) {
  const { content, storage, random, today } = context;
  const title = sessionTitle(spec, content);
  const progress = storage.progress();
  const { isTimed, isRecallOn } = storage.settings();
  const session = { content, progress, today: today(), random, isTimed, isRecallOn };
  const questions = buildSession(spec, session);
  if (questions.length === 0) {
    return nothingDueScreen(
      title,
      content.words().some(({ id }) => progress[id]),
    );
  }
  const round = new RoundController(context, spec, questions);
  if (spec.kind !== 'heute') storage.saveLastSession(sessionHash(spec));
  return {
    title,
    element: round.element,
    initialFocus: round.frame.interaction.initialFocus,
    isLeaveGuarded: () => round.isRunning(),
    onKey: (event) => round.onKey(event),
    pause: () => round.countdown?.pause(),
    resume: () => round.countdown?.resume(),
    dispose: () => {
      round.send({ type: 'abort' });
      round.stopClock();
    },
  };
}
