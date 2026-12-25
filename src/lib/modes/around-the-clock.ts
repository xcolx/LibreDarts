import { t } from '../i18n';
import { createBase, dartsText, endVisit, finish, percent, TARGET_COLOR, type Config, type Mode, type ModeState } from './mode';

interface ClockConfig extends Config {
  /** Doubles move on by two numbers and trebles by three. */
  skip: boolean;
  /** Ends the game with the 20. */
  noBull: boolean;
}

interface ClockState extends ModeState {
  /** Targets each player has completed. */
  progress: number[];
  darts: number[];
  hits: number[];
}

const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);

/** 1 to 20, then the bull unless it is left out. */
const targetsOf = (config: ClockConfig) => (config.noBull ? NUMBERS : [...NUMBERS, 25]);

/** Name of the current target, or of the last one when done. */
function label(config: ClockConfig, progress: number): string {
  const targets = targetsOf(config);
  const target = targets[Math.min(progress, targets.length - 1)]!;
  return target === 25 ? t.input.bull : String(target);
}

export const aroundTheClock: Mode<ClockConfig, ClockState> = {
  group: 'party',
  minPlayers: 1,
  defaults: { skip: false, noBull: false },
  options: [
    { type: 'switch', key: 'noBull', label: t.modes.aroundTheClock.noBull, about: t.modes.aroundTheClock.noBullAbout },
    { type: 'switch', key: 'skip', label: t.modes.aroundTheClock.skip, about: t.modes.aroundTheClock.skipAbout },
  ],

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    progress: Array(playerCount).fill(0),
    darts: Array(playerCount).fill(0),
    hits: Array(playerCount).fill(0),
  }),

  apply(state, config, input) {
    if (input.type !== 'dart') return;
    const { dart } = input;
    const player = state.current;
    const targets = targetsOf(config);
    const last = targets.length - 1;
    state.visit.push(dart);
    state.darts[player]!++;

    if (dart.number === targets[state.progress[player]!]) {
      state.hits[player]!++;
      if (state.progress[player] === last) {
        state.progress[player] = targets.length;
        return finish(state, [player], dartsText(state.visit));
      }
      // The last target always has to be hit itself, so skipping stops there.
      state.progress[player] = Math.min(state.progress[player]! + (config.skip ? dart.multiplier : 1), last);
    }
    if (state.visit.length === 3) endVisit(state, dartsText(state.visit));
  },

  display(state, config) {
    const targets = targetsOf(config);
    const progress = state.progress[state.current]!;
    return {
      status: t.play.round(state.round + 1),
      value: label(config, progress),
      valueLabel: t.play.aimAt,
      marks: progress < targets.length ? [{ number: targets[progress]!, color: TARGET_COLOR }] : [],
      players: state.progress.map((done, player) => ({
        score: done >= targets.length ? '✓' : label(config, done),
        stats: [t.play.darts(state.darts[player]!)],
      })),
    };
  },

  results: (state, config) => [
    { label: t.stats.reached, values: state.progress.map((done) => label(config, done)) },
    { label: t.stats.darts, values: state.darts },
    { label: t.stats.hitRate, values: state.hits.map((hits, player) => percent(hits, state.darts[player]!)) },
  ],
};
