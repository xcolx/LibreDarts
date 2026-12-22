import { dartScore } from '../darts';
import { canFinishWith, findCheckout } from '../games/checkout';
import { t } from '../i18n';
import { createBase, endVisit, finish, percent, type Config, type Mode, type ModeState } from './mode';

const RANGES = { easy: [2, 40], medium: [41, 100], hard: [101, 170] } as const;
type Range = keyof typeof RANGES;

interface CheckoutConfig extends Config {
  rounds: number;
  range: Range;
  /** Score to finish in each round, filled in when the game starts. */
  targets: number[];
}

interface CheckoutState extends ModeState {
  /** Every score finished so far. */
  checkouts: number[];
  darts: number;
}

const text = t.modes.checkoutTraining;

const remaining = (state: ModeState, config: CheckoutConfig) =>
  state.visit.reduce((rest, dart) => rest - dartScore(dart), config.targets[state.round]!);

export const checkoutTraining: Mode<CheckoutConfig, CheckoutState> = {
  group: 'practice',
  defaults: { rounds: 10, range: 'easy', targets: [] },
  options: [
    {
      type: 'choice',
      key: 'rounds',
      label: t.setup.rounds,
      options: [5, 10, 20].map((value) => ({ value, label: String(value) })),
    },
    {
      type: 'choice',
      key: 'range',
      label: text.range,
      options: (Object.keys(RANGES) as Range[]).map((value) => ({ value, label: text[value] })),
    },
  ],

  prepare(config) {
    const [min, max] = RANGES[config.range];
    const targets: number[] = [];
    while (targets.length < config.rounds) {
      const score = min + Math.floor(Math.random() * (max - min + 1));
      if (score !== targets[targets.length - 1] && findCheckout(score, 3, 'double')) targets.push(score);
    }
    return { ...config, targets };
  },

  create: (_, playerCount) => ({ ...createBase(playerCount), checkouts: [], darts: 0 }),

  apply(state, config, input) {
    if (input.type !== 'dart') return;
    state.visit.push(input.dart);
    state.darts++;

    const rest = remaining(state, config);
    const isCheckout = rest === 0 && canFinishWith(input.dart, 'double');
    // With 1 or less left there is no double to finish on.
    if (rest > 1 && state.visit.length < 3) return;

    const target = config.targets[state.round]!;
    if (isCheckout) state.checkouts.push(target);
    const entry = `${target} ${isCheckout ? '✓' : '✗'}`;

    if (state.round === config.rounds - 1) finish(state, [], entry);
    else endVisit(state, entry);
  },

  display: (state, config) => ({
    status: t.play.roundOf(state.round + 1, config.rounds),
    value: remaining(state, config),
    valueLabel: t.x01.rest,
    players: [
      {
        score: state.checkouts.length,
        stats: [`${text.missed} ${state.log[0]!.length - state.checkouts.length}`],
      },
    ],
  }),

  results: (state, config) => [
    { label: text.finished, values: [`${state.checkouts.length} / ${config.rounds}`] },
    { label: text.rate, values: [percent(state.checkouts.length, config.rounds)] },
    { label: text.highest, values: [state.checkouts.length ? Math.max(...state.checkouts) : '–'] },
    { label: t.stats.darts, values: [state.darts] },
  ],
};
