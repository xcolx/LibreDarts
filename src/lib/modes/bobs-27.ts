import { dartLabel, dartScore } from '../darts';
import { t } from '../i18n';
import { DOUBLES, doubleMark, isSameDart } from './doubles-practice';
import { createBase, endVisit, finish, percent, type Mode, type ModeState } from './mode';

interface BobsState extends ModeState {
  /** Includes the hits of the visit in progress. */
  points: number;
  hits: number;
}

export const bobs27: Mode<Record<string, never>, BobsState> = {
  group: 'practice',
  defaults: {},
  options: [],

  create: (_, playerCount) => ({ ...createBase(playerCount), points: 27, hits: 0 }),

  apply(state, _, input) {
    if (input.type !== 'dart') return;
    const target = DOUBLES[state.round]!;
    const value = dartScore(target);
    state.visit.push(input.dart);

    if (isSameDart(input.dart, target)) {
      state.hits++;
      state.points += value;
    }
    if (state.visit.length < 3) return;

    const hits = state.visit.filter((dart) => isSameDart(dart, target)).length;
    if (hits === 0) state.points -= value;
    const entry = hits ? `+${hits * value}` : `−${value}`;

    if (state.points <= 0 || state.round === DOUBLES.length - 1) finish(state, [], entry);
    else endVisit(state, entry);
  },

  display(state) {
    const target = DOUBLES[state.round]!;
    return {
      status: t.play.roundOf(state.round + 1, DOUBLES.length),
      value: dartLabel(target),
      valueLabel: t.play.aimAt,
      marks: [doubleMark(target)],
      players: [{ score: state.points, stats: [`${t.stats.hits} ${state.hits}`] }],
    };
  },

  results(state) {
    const rounds = state.log[0]!.length;
    return [
      { label: t.stats.points, values: [state.points] },
      { label: t.stats.rounds, values: [rounds] },
      { label: t.stats.hits, values: [state.hits] },
      { label: t.stats.hitRate, values: [percent(state.hits, rounds * 3)] },
    ];
  },
};
