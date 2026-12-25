import { dartScore } from '../darts';
import { canFinishWith } from '../games/checkout';
import { t } from '../i18n';
import { createBase, endVisit, finish, percent, type Config, type Mode, type ModeState } from './mode';

const START = 121;
/** Visits per attempt, nine darts in total. */
const TURNS = 3;

interface OneTwentyOneConfig extends Config {
  rounds: number;
  /** What happens to the target after a failed attempt. */
  onFail: 'down' | 'reset';
}

/** A round is one attempt, so the history has one entry per attempt. */
interface OneTwentyOneState extends ModeState {
  target: number;
  /** What was left before the visit in progress. */
  rest: number;
  /** Visits completed in this attempt. */
  turn: number;
  /** Every score finished so far. */
  checkouts: number[];
  darts: number;
}

const text = t.modes.oneTwentyOne;
const shared = t.modes.checkoutTraining;

const remaining = (state: OneTwentyOneState) => state.visit.reduce((rest, dart) => rest - dartScore(dart), state.rest);

export const oneTwentyOne: Mode<OneTwentyOneConfig, OneTwentyOneState> = {
  group: 'practice',
  defaults: { rounds: 10, onFail: 'down' },
  options: [
    {
      type: 'choice',
      key: 'rounds',
      label: t.setup.rounds,
      options: [5, 10, 20].map((value) => ({ value, label: String(value) })),
    },
    {
      type: 'choice',
      key: 'onFail',
      label: text.onFail,
      options: [
        { value: 'down', label: text.down },
        { value: 'reset', label: text.reset },
      ],
    },
  ],

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    target: START,
    rest: START,
    turn: 0,
    checkouts: [],
    darts: 0,
  }),

  apply(state, config, input) {
    if (input.type !== 'dart') return;
    state.visit.push(input.dart);
    state.darts++;

    const rest = remaining(state);
    const isCheckout = rest === 0 && canFinishWith(input.dart, 'double');
    // With 1 or less left there is no double to finish on.
    const isBust = !isCheckout && rest <= 1;
    if (!isCheckout && !isBust && state.visit.length < 3) return;

    state.visit = [];
    if (!isBust) state.rest = rest;
    state.turn++;
    if (!isCheckout && state.turn < TURNS) return;

    const entry = `${state.target} ${isCheckout ? '✓' : '✗'}`;
    if (isCheckout) {
      state.checkouts.push(state.target);
      state.target++;
    } else {
      state.target = config.onFail === 'reset' ? START : state.target - 1;
    }
    state.rest = state.target;
    state.turn = 0;

    if (state.round === config.rounds - 1) finish(state, [], entry);
    else endVisit(state, entry);
  },

  display: (state, config) => ({
    status: t.play.roundOf(state.round + 1, config.rounds),
    value: remaining(state),
    valueLabel: t.x01.rest,
    players: [
      {
        score: state.checkouts.length,
        stats: [text.turn(state.turn + 1, TURNS), `${text.target} ${state.target}`],
      },
    ],
  }),

  results: (state, config) => [
    { label: shared.finished, values: [`${state.checkouts.length} / ${config.rounds}`] },
    { label: shared.rate, values: [percent(state.checkouts.length, config.rounds)] },
    { label: shared.highest, values: [state.checkouts.length ? Math.max(...state.checkouts) : '–'] },
    { label: t.stats.darts, values: [state.darts] },
  ],
};
