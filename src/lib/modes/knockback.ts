import { dartScore } from '../darts';
import { isPossibleTotal } from '../games/x01';
import { t } from '../i18n';
import { createBase, endVisit, finish, type Config, type Mode, type ModeState } from './mode';

interface KnockbackConfig extends Config {
  /** Score to reach exactly. */
  target: number;
}

interface KnockbackState extends ModeState {
  points: number[];
  /** What last happened to each player, such as the points of their visit. */
  last: (string | number | null)[];
  best: number[];
  /** How often each player sent someone back, and was sent back. */
  knockbacks: number[];
  knocked: number[];
}

const text = t.modes.knockback;

const visitPoints = (state: ModeState) => state.visit.reduce((sum, dart) => sum + dartScore(dart), 0);

export const knockback: Mode<KnockbackConfig, KnockbackState> = {
  group: 'party',
  acceptsTotal: true,
  defaults: { target: 301 },
  options: [
    {
      type: 'choice',
      key: 'target',
      label: text.target,
      options: [201, 301, 501].map((value) => ({ value, label: String(value) })),
      custom: { min: 50, max: 1001 },
    },
  ],

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    points: Array(playerCount).fill(0),
    last: Array(playerCount).fill(null),
    best: Array(playerCount).fill(0),
    knockbacks: Array(playerCount).fill(0),
    knocked: Array(playerCount).fill(0),
  }),

  apply(state, config, input) {
    if (input.type === 'player') return;
    if (input.type === 'dart') state.visit.push(input.dart);
    // A total stands for the whole visit and replaces darts already entered.
    const points = input.type === 'total' ? input.points : visitPoints(state);
    const player = state.current;
    const score = state.points[player]! + points;

    if (score > config.target) {
      state.last[player] = t.x01.bustShort;
      return endVisit(state, t.x01.bustShort);
    }
    if (input.type === 'dart' && state.visit.length < 3 && score < config.target) return;

    state.points[player] = score;
    state.last[player] = points;
    state.best[player] = Math.max(state.best[player]!, points);
    if (score === config.target) return finish(state, [player], points);

    state.points.forEach((other, index) => {
      if (index === player || other !== score || score === 0) return;
      state.points[index] = 0;
      state.last[index] = text.backToZero;
      state.knockbacks[player]!++;
      state.knocked[index]!++;
      const log = state.log[index]!;
      log.push(`${log.pop()} → 0`);
    });
    endVisit(state, points);
  },

  display(state, config) {
    const live = state.points[state.current]! + visitPoints(state);
    return {
      status: text.firstTo(config.target),
      value: visitPoints(state),
      players: state.points.map((points, player) => {
        const isCurrent = player === state.current;
        const last = state.last[player]!;
        const gap = points - live;
        const stats: string[] = [];
        if (isCurrent) stats.push(`${t.x01.rest} ${config.target - live}`);
        else if (gap > 0 && isPossibleTotal(gap)) stats.push(text.ahead(gap));
        if (last !== null) stats.push(typeof last === 'number' ? `${t.x01.last} ${last}` : last);
        return { score: isCurrent ? live : points, stats };
      }),
    };
  },

  results: (state) => [
    { label: t.stats.points, values: state.points },
    { label: t.x01.statBestVisit, values: state.best },
    { label: text.knockbacks, values: state.knockbacks },
    { label: text.knocked, values: state.knocked },
  ],
};
