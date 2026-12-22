import KillerBoard from '../../components/KillerBoard.svelte';
import KillerSetup from '../../components/KillerSetup.svelte';
import { t } from '../i18n';
import { createBase, dartsText, endVisit, finish, type Config, type Mode, type ModeState } from './mode';

export interface KillerConfig extends Config {
  /** Lives needed to become a killer. */
  lives: number;
  /** Doubles count as two and trebles as three. */
  bySegment: boolean;
  /** Hitting others before being a killer gives them lives. */
  chaos: boolean;
  /** Killers lose lives by hitting their own number. */
  backfire: boolean;
  assignment: 'random' | 'manual';
  /** Number of each player. */
  numbers: number[];
}

export interface KillerState extends ModeState {
  lives: number[];
  out: boolean[];
  /** Players each player has knocked out. */
  kills: number[];
  marks: number[];
  darts: number[];
}

export const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);

const COLORS = [
  '#4d9bff',
  '#ff6152',
  '#ffd23d',
  '#35c97a',
  '#b388ff',
  '#ff9330',
  '#35d3e3',
  '#ff85cb',
  '#b9e04a',
  '#b7c4c9',
];

/** Bright enough for the dark dartboard and for dark text on top. */
export function playerColor(player: number): string {
  return COLORS[player % COLORS.length]!;
}

/** Keeps valid numbers and replaces missing, invalid and duplicate ones. Repeats only with more than 20 players. */
export function fillNumbers(numbers: readonly (number | undefined)[], playerCount: number): number[] {
  const kept = Array.from({ length: playerCount }, (_, player) => {
    const number = numbers[player];
    return number && NUMBERS.includes(number) && numbers.indexOf(number) === player ? number : undefined;
  });
  const free = NUMBERS.filter((number) => !kept.includes(number));
  return kept.map((number, player) => number ?? free.shift() ?? NUMBERS[player % NUMBERS.length]!);
}

function randomNumbers(playerCount: number): number[] {
  const pool = [...NUMBERS];
  const shuffled = NUMBERS.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]!);
  return Array.from({ length: playerCount }, (_, player) => shuffled[player % shuffled.length]!);
}

export const killer: Mode<KillerConfig, KillerState> = {
  group: 'party',
  defaults: { lives: 3, bySegment: true, chaos: false, backfire: false, assignment: 'random', numbers: [] },
  options: [
    {
      type: 'choice',
      key: 'lives',
      label: t.modes.killer.lives,
      options: [3, 5, 10].map((value) => ({ value, label: String(value) })),
      custom: { min: 1, max: 20 },
    },
    { type: 'switch', key: 'bySegment', label: t.modes.killer.bySegment, about: t.modes.killer.bySegmentAbout },
    { type: 'switch', key: 'chaos', label: t.modes.killer.chaos, about: t.modes.killer.chaosAbout },
    { type: 'switch', key: 'backfire', label: t.modes.killer.backfire, about: t.modes.killer.backfireAbout },
    {
      type: 'choice',
      key: 'assignment',
      label: t.modes.killer.assignment,
      options: [
        { value: 'random', label: t.modes.killer.random },
        { value: 'manual', label: t.modes.killer.manual },
      ],
    },
  ],
  Setup: KillerSetup,
  Board: KillerBoard,

  prepare: (config, playerCount) => ({
    ...config,
    numbers: config.assignment === 'manual' ? fillNumbers(config.numbers, playerCount) : randomNumbers(playerCount),
  }),

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    lives: Array(playerCount).fill(0),
    out: Array(playerCount).fill(false),
    kills: Array(playerCount).fill(0),
    marks: Array(playerCount).fill(0),
    darts: Array(playerCount).fill(0),
  }),

  apply(state, config, input) {
    if (input.type !== 'dart') return;
    const { dart } = input;
    const { current, lives, out } = state;
    const max = config.lives;
    const value = config.bySegment ? dart.multiplier : 1;
    const isKiller = lives[current] === max;
    state.visit.push(dart);
    state.darts[current]!++;

    // Only with more than 20 players can a number belong to several of them.
    config.numbers.forEach((number, player) => {
      if (number !== dart.number || out[player]) return;
      const gained = Math.min(lives[player]! + value, max);

      if (player === current) {
        if (!isKiller) {
          lives[player] = gained;
          state.marks[current]! += value;
        } else if (config.backfire) {
          lives[player] = Math.max(lives[player]! - value, 0);
        }
      } else if (isKiller) {
        state.marks[current]! += value;
        if (lives[player]! < value) {
          out[player] = true;
          state.kills[current]!++;
        }
        lives[player] = Math.max(lives[player]! - value, 0);
      } else if (config.chaos) {
        lives[player] = gained;
      }
    });

    const left = out.flatMap((isOut, player) => (isOut ? [] : [player]));
    if (left.length === 1) finish(state, left, dartsText(state.visit));
    else if (state.visit.length === 3) endVisit(state, dartsText(state.visit), (player) => !out[player]);
  },

  display(state, config) {
    const isKiller = state.lives[state.current] === config.lives;
    return {
      status: t.play.round(state.round + 1),
      value: isKiller ? t.modes.killer.kill : config.numbers[state.current]!,
      valueLabel: isKiller ? t.modes.killer.canNow : t.play.aimAt,
      marks: config.numbers.flatMap((number, player) =>
        state.out[player] ? [] : [{ number, color: playerColor(player) }],
      ),
      players: state.lives.map((lives, player) => ({ score: lives, out: state.out[player] })),
    };
  },

  results: (state) => [
    { label: t.modes.killer.livesLeft, values: state.lives },
    { label: t.modes.killer.kills, values: state.kills },
    {
      label: t.modes.killer.marksPerRound,
      values: state.marks.map((marks, player) => (marks / Math.max(state.log[player]!.length, 1)).toFixed(2)),
    },
    { label: t.stats.darts, values: state.darts },
  ],
};
