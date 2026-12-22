import { t } from '../i18n';
import { createBase, dartsText, endVisit, finish, percent, TARGET_COLOR, type Config, type Mode, type ModeState } from './mode';

interface ClockConfig extends Config {
  /** Doubles move on by two numbers and trebles by three. */
  skip: boolean;
}

interface ClockState extends ModeState {
  /** Targets each player has completed, 21 means done. */
  progress: number[];
  darts: number[];
  hits: number[];
}

/** 1 to 20, then the bull. */
const TARGETS = [...Array.from({ length: 20 }, (_, i) => i + 1), 25];

const label = (progress: number) => (progress >= 20 ? t.input.bull : String(TARGETS[progress]));

export const aroundTheClock: Mode<ClockConfig, ClockState> = {
  group: 'party',
  minPlayers: 1,
  defaults: { skip: false },
  options: [{ type: 'switch', key: 'skip', label: t.modes.aroundTheClock.skip, about: t.modes.aroundTheClock.skipAbout }],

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
    state.visit.push(dart);
    state.darts[player]!++;

    if (dart.number === TARGETS[state.progress[player]!]) {
      state.hits[player]!++;
      if (dart.number === 25) {
        state.progress[player] = TARGETS.length;
        return finish(state, [player], dartsText(state.visit));
      }
      // The bull always has to be hit itself, so skipping stops there.
      state.progress[player] = Math.min(state.progress[player]! + (config.skip ? dart.multiplier : 1), 20);
    }
    if (state.visit.length === 3) endVisit(state, dartsText(state.visit));
  },

  display(state) {
    const progress = state.progress[state.current]!;
    return {
      status: t.play.round(state.round + 1),
      value: label(progress),
      valueLabel: t.play.aimAt,
      marks: progress < TARGETS.length ? [{ number: TARGETS[progress]!, color: TARGET_COLOR }] : [],
      players: state.progress.map((done, player) => ({
        score: done >= TARGETS.length ? '✓' : label(done),
        stats: [t.play.darts(state.darts[player]!)],
      })),
    };
  },

  results: (state) => [
    { label: t.stats.reached, values: state.progress.map((done) => label(Math.min(done, 20))) },
    { label: t.stats.darts, values: state.darts },
    { label: t.stats.hitRate, values: state.hits.map((hits, player) => percent(hits, state.darts[player]!)) },
  ],
};
