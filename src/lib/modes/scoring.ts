import { dartScore } from '../darts';
import { t } from '../i18n';
import { createBase, endVisit, finish, leaders, type Config, type Mode, type ModeState } from './mode';

interface ScoringConfig extends Config {
  rounds: number;
}

interface ScoringState extends ModeState {
  points: number[];
  darts: number[];
}

const visitPoints = (state: ModeState) => state.visit.reduce((sum, dart) => sum + dartScore(dart), 0);
const average = (state: ScoringState, player: number) =>
  state.darts[player] ? ((state.points[player]! / state.darts[player]!) * 3).toFixed(1) : '0.0';

/** Score training and High Score share their rules and only differ in the number of players. */
function createScoringMode(group: 'practice' | 'party'): Mode<ScoringConfig, ScoringState> {
  return {
    group,
    acceptsTotal: true,
    defaults: { rounds: 10 },
    options: [
      {
        type: 'choice',
        key: 'rounds',
        label: t.setup.rounds,
        options: [5, 10, 20].map((value) => ({ value, label: String(value) })),
      },
    ],

    create: (_, playerCount) => ({
      ...createBase(playerCount),
      points: Array(playerCount).fill(0),
      darts: Array(playerCount).fill(0),
    }),

    apply(state, config, input) {
      if (input.type === 'player') return;
      if (input.type === 'dart') {
        state.visit.push(input.dart);
        if (state.visit.length < 3) return;
      }
      // A total stands for the whole visit and replaces darts already entered.
      const points = input.type === 'total' ? input.points : visitPoints(state);
      state.points[state.current]! += points;
      state.darts[state.current]! += 3;

      const isLast = state.round === config.rounds - 1 && state.current === state.points.length - 1;
      if (isLast) finish(state, group === 'party' ? leaders(state.points) : [], points);
      else endVisit(state, points);
    },

    display: (state, config) => ({
      status: t.play.roundOf(state.round + 1, config.rounds),
      value: visitPoints(state),
      players: state.points.map((points, player) => ({
        score: points + (player === state.current ? visitPoints(state) : 0),
        stats: [`${t.x01.average} ${average(state, player)}`],
      })),
    }),

    results(state) {
      const visits = state.log.map((log) => log.map(Number));
      return [
        { label: t.stats.points, values: state.points },
        { label: t.x01.statAverage, values: state.points.map((_, player) => average(state, player)) },
        { label: t.x01.statBestVisit, values: visits.map((log) => Math.max(0, ...log)) },
        { label: t.x01.stat180, values: visits.map((log) => log.filter((points) => points === 180).length) },
      ];
    },
  };
}

export const scoreTraining = createScoringMode('practice');
export const highScore = createScoringMode('party');
