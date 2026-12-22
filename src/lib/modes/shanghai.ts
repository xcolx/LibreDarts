import { dartScore } from '../darts';
import { t } from '../i18n';
import { createBase, endVisit, finish, percent, TARGET_COLOR, type Config, type Mode, type ModeState } from './mode';

interface ShanghaiConfig extends Config {
  /** Also the last number, because round n is played on number n. */
  rounds: number;
}

interface ShanghaiState extends ModeState {
  /** Includes the hits of the visit in progress. */
  points: number;
  hits: number;
  shanghais: number;
}

export const shanghai: Mode<ShanghaiConfig, ShanghaiState> = {
  group: 'practice',
  defaults: { rounds: 20 },
  options: [
    {
      type: 'choice',
      key: 'rounds',
      label: t.modes.shanghai.upTo,
      options: [7, 20].map((value) => ({ value, label: String(value) })),
    },
  ],

  create: (_, playerCount) => ({ ...createBase(playerCount), points: 0, hits: 0, shanghais: 0 }),

  apply(state, config, input) {
    if (input.type !== 'dart') return;
    const number = state.round + 1;
    state.visit.push(input.dart);

    if (input.dart.number === number) {
      state.hits++;
      state.points += dartScore(input.dart);
    }
    if (state.visit.length < 3) return;

    const hits = state.visit.filter((dart) => dart.number === number);
    if (new Set(hits.map((dart) => dart.multiplier)).size === 3) state.shanghais++;
    const points = hits.reduce((sum, dart) => sum + dartScore(dart), 0);

    if (number === config.rounds) finish(state, [], points);
    else endVisit(state, points);
  },

  display(state, config) {
    const number = state.round + 1;
    return {
      status: t.play.roundOf(number, config.rounds),
      value: number,
      valueLabel: t.play.aimAt,
      marks: [{ number, color: TARGET_COLOR }],
      players: [{ score: state.points, stats: [`${t.modes.shanghai.count} ${state.shanghais}`] }],
    };
  },

  results: (state) => [
    { label: t.stats.points, values: [state.points] },
    { label: t.modes.shanghai.count, values: [state.shanghais] },
    { label: t.stats.hits, values: [state.hits] },
    { label: t.stats.hitRate, values: [percent(state.hits, state.log[0]!.length * 3)] },
  ],
};
