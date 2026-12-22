import CricketBoard from '../../components/CricketBoard.svelte';
import type { Dart } from '../darts';
import { t } from '../i18n';
import { createBase, dartsText, endVisit, finish, TARGET_COLOR, type Config, type Mode, type ModeState } from './mode';

export interface CricketConfig extends Config {
  /** Points go to the opponents and the lowest score wins. */
  cutThroat: boolean;
}

export interface CricketState extends ModeState {
  /** Marks from 0 to 3 per player, in the order of the targets. */
  marks: number[][];
  points: number[];
  /** Marks of the visit in progress, including those that scored. */
  visitMarks: number;
  /** The same for the whole game per player. */
  totalMarks: number[];
  darts: number[];
}

export const TARGETS = [20, 19, 18, 17, 16, 15, 25];

const isClosed = (marks: number) => marks >= 3;

/** Opponents of the current player who have not closed the target yet. */
const openOpponents = (state: CricketState, target: number) =>
  state.marks.flatMap((marks, player) => (player !== state.current && !isClosed(marks[target]!) ? [player] : []));

function hit(state: CricketState, config: CricketConfig, dart: Dart): void {
  const target = TARGETS.indexOf(dart.number);
  if (target < 0) return;
  const marks = state.marks[state.current]!;
  const closing = Math.min(dart.multiplier, 3 - marks[target]!);
  const open = openOpponents(state, target);
  const scoring = open.length ? dart.multiplier - closing : 0;

  marks[target]! += closing;
  for (const player of config.cutThroat ? open : [state.current]) state.points[player]! += scoring * dart.number;
  state.visitMarks += closing + scoring;
  state.totalMarks[state.current]! += closing + scoring;
}

function hasWon(state: CricketState, config: CricketConfig): boolean {
  const best = config.cutThroat ? Math.min(...state.points) : Math.max(...state.points);
  return state.marks[state.current]!.every(isClosed) && state.points[state.current] === best;
}

export const cricket: Mode<CricketConfig, CricketState> = {
  group: 'party',
  defaults: { cutThroat: false },
  options: [{ type: 'switch', key: 'cutThroat', label: t.modes.cricket.cutThroat, about: t.modes.cricket.cutThroatAbout }],
  Board: CricketBoard,

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    marks: Array.from({ length: playerCount }, () => TARGETS.map(() => 0)),
    points: Array(playerCount).fill(0),
    visitMarks: 0,
    totalMarks: Array(playerCount).fill(0),
    darts: Array(playerCount).fill(0),
  }),

  apply(state, config, input) {
    if (input.type !== 'dart') return;
    state.visit.push(input.dart);
    state.darts[state.current]!++;
    hit(state, config, input.dart);

    if (hasWon(state, config)) return finish(state, [state.current], dartsText(state.visit));
    if (state.visit.length === 3) {
      endVisit(state, dartsText(state.visit));
      state.visitMarks = 0;
    }
  },

  display: (state) => ({
    status: t.play.round(state.round + 1),
    value: state.visitMarks,
    valueLabel: t.modes.cricket.marksMade,
    marks: TARGETS.filter(
      (_, target) => !isClosed(state.marks[state.current]![target]!) || openOpponents(state, target).length,
    ).map((number) => ({ number, color: TARGET_COLOR })),
    players: state.points.map((score) => ({ score })),
  }),

  results: (state) => [
    { label: t.stats.points, values: state.points },
    {
      label: t.modes.cricket.closed,
      values: state.marks.map((marks) => `${marks.filter(isClosed).length} / ${TARGETS.length}`),
    },
    {
      label: t.modes.cricket.marksPerRound,
      values: state.totalMarks.map((marks, player) => (marks / (state.log[player]!.length || 1)).toFixed(1)),
    },
    { label: t.stats.darts, values: state.darts },
  ],
};
