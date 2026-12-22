import { dartScore, type Dart } from '../darts';
import { t } from '../i18n';
import {
  createBase,
  endVisit,
  finish,
  leaders,
  percent,
  TARGET_COLOR,
  type Config,
  type Mark,
  type Mode,
  type ModeState,
} from './mode';

interface HalveItState extends ModeState {
  points: number[];
  hits: number[];
  halved: number[];
  bestVisit: number[];
}

interface Target {
  /** At most 4 characters. */
  name: string;
  /** Replaces "Aim at" when the name alone is not clear enough. */
  label?: string;
  marks: Mark[];
}

const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);

const single = (number: number, name = String(number)): Target => ({ name, marks: [{ number, color: TARGET_COLOR }] });
const any = (multiplier: 2 | 3, numbers: number[], name: string, label: string): Target => ({
  name,
  label,
  marks: numbers.map((number) => ({ number, multipliers: [multiplier], color: TARGET_COLOR })),
});

const TARGETS: Target[] = [
  single(15),
  single(16),
  any(2, [...NUMBERS, 25], 'D', t.modes.halveIt.anyDouble),
  single(17),
  single(18),
  any(3, NUMBERS, 'T', t.modes.halveIt.anyTreble),
  single(19),
  single(20),
  single(25, t.input.bull),
];

const isHit = (target: Target, dart: Dart) =>
  target.marks.some(
    ({ number, multipliers }) => number === dart.number && (!multipliers || multipliers.includes(dart.multiplier)),
  );

const visitHits = (state: ModeState) => state.visit.filter((dart) => isHit(TARGETS[state.round]!, dart));
const visitPoints = (state: ModeState) => visitHits(state).reduce((sum, dart) => sum + dartScore(dart), 0);

export const halveIt: Mode<Config, HalveItState> = {
  group: 'party',
  defaults: {},
  options: [],

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    points: Array(playerCount).fill(40),
    hits: Array(playerCount).fill(0),
    halved: Array(playerCount).fill(0),
    bestVisit: Array(playerCount).fill(0),
  }),

  apply(state, _, input) {
    if (input.type !== 'dart') return;
    state.visit.push(input.dart);
    if (state.visit.length < 3) return;

    const player = state.current;
    const gained = visitPoints(state);
    state.hits[player]! += visitHits(state).length;
    state.bestVisit[player] = Math.max(state.bestVisit[player]!, gained);
    if (gained) {
      state.points[player]! += gained;
    } else {
      state.points[player] = Math.ceil(state.points[player]! / 2);
      state.halved[player]!++;
    }

    const entry = gained ? `+${gained}` : '½';
    const isLast = state.round === TARGETS.length - 1 && player === state.points.length - 1;
    if (isLast) finish(state, leaders(state.points), entry);
    else endVisit(state, entry);
  },

  display(state) {
    const target = TARGETS[state.round]!;
    return {
      status: t.play.roundOf(state.round + 1, TARGETS.length),
      value: target.name,
      valueLabel: target.label ?? t.play.aimAt,
      marks: target.marks,
      players: state.points.map((points, player) => ({
        score: points + (player === state.current ? visitPoints(state) : 0),
        stats: [
          `${t.x01.last} ${state.log[player]!.at(-1) ?? '–'}`,
          `${t.modes.halveIt.halved} ${state.halved[player]}×`,
        ],
      })),
    };
  },

  results: (state) => [
    { label: t.stats.points, values: state.points },
    { label: t.modes.halveIt.timesHalved, values: state.halved },
    { label: t.x01.statBestVisit, values: state.bestVisit },
    { label: t.stats.hits, values: state.hits },
    {
      label: t.stats.hitRate,
      values: state.hits.map((hits, player) => percent(hits, state.log[player]!.length * 3)),
    },
  ],
};
