import { BULL, dartLabel, type Dart } from '../darts';
import { t } from '../i18n';
import { createBase, dartsText, endVisit, finish, percent, TARGET_COLOR, type Mark, type Mode, type ModeState } from './mode';

interface DoublesState extends ModeState {
  /** Doubles hit so far, 21 means done. */
  completed: number;
  darts: number;
}

/** D1 to D20, then the bullseye. */
export const DOUBLES: Dart[] = [...Array.from({ length: 20 }, (_, i): Dart => ({ number: i + 1, multiplier: 2 })), BULL];

export const isSameDart = (a: Dart, b: Dart) => a.number === b.number && a.multiplier === b.multiplier;
export const doubleMark = (target: Dart): Mark => ({ number: target.number, multipliers: [2], color: TARGET_COLOR });

export const doublesPractice: Mode<Record<string, never>, DoublesState> = {
  group: 'practice',
  defaults: {},
  options: [],

  create: (_, playerCount) => ({ ...createBase(playerCount), completed: 0, darts: 0 }),

  apply(state, _, input) {
    if (input.type !== 'dart') return;
    state.visit.push(input.dart);
    state.darts++;

    if (isSameDart(input.dart, DOUBLES[state.completed]!)) state.completed++;
    if (state.completed === DOUBLES.length) finish(state, [], dartsText(state.visit));
    else if (state.visit.length === 3) endVisit(state, dartsText(state.visit));
  },

  display(state) {
    // Also read after the game has finished, when there is no next double.
    const target = DOUBLES[state.completed] ?? BULL;
    return {
      status: t.play.round(state.round + 1),
      value: dartLabel(target),
      valueLabel: t.play.aimAt,
      marks: [doubleMark(target)],
      players: [
        {
          score: state.completed,
          stats: [t.play.darts(state.darts), `${t.stats.hitRate} ${percent(state.completed, state.darts)}`],
        },
      ],
    };
  },

  results: (state) => [
    { label: t.stats.darts, values: [state.darts] },
    { label: t.stats.hitRate, values: [percent(state.completed, state.darts)] },
  ],
};
