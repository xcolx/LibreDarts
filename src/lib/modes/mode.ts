import type { Component } from 'svelte';
import { dartLabel, type Dart, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import type { Player } from '../players.svelte';

/** Settings of a mode. Plain values only, because they are saved in the browser. */
export type Config = Record<string, string | number | boolean | number[]>;

/** State every mode shares. Modes extend it with their own fields. */
export interface ModeState {
  /** Player whose turn it is. */
  current: number;
  /** Rounds completed by everyone, counted from 0. */
  round: number;
  /** Darts of the visit in progress. */
  visit: Dart[];
  /** Result of every completed visit per player, shown in the history. */
  log: (string | number)[][];
  finished: boolean;
  /** One player, several for a draw, or none for practice modes. */
  winners: number[];
}

/** A setting shown on the setup page. `key` is the name of the setting in the config. */
export type Option =
  | {
      type: 'choice';
      key: string;
      label: string;
      options: { value: string | number; label: string }[];
      /** Also allows any other number in this range. */
      custom?: { min: number; max: number };
    }
  | { type: 'switch'; key: string; label: string; about: string };

/** Colours a number on the dartboard and keypad. Without `multipliers` the whole number is coloured. */
export interface Mark {
  number: number;
  multipliers?: Multiplier[];
  color: string;
}

/** Everything the play view shows about the current state. */
export interface Display {
  /** Small text next to the title, such as the round. */
  status?: string;
  /** Shown very large next to the darts: what to aim at, or the points of this visit. At most 4 characters. */
  value: string | number;
  /** Explains the value, such as "Aim at". Not needed for points. */
  valueLabel?: string;
  marks?: Mark[];
  /** Asks to pick one of these players before the game goes on. The answer is an input of type `player`. */
  question?: { title: string; text: string; players: number[] };
  /** The scores only count for the current round, so the history shows no total. */
  roundScores?: boolean;
  players: {
    score: string | number;
    /** Short facts below the name. */
    stats?: string[];
    out?: boolean;
  }[];
}

export interface ResultRow {
  label: string;
  /** One value per player. */
  values: (string | number)[];
}

export interface Mode<C extends Config = Config, S extends ModeState = ModeState> {
  /** Practice modes are played alone and never ask for players. */
  group: 'practice' | 'party';
  /** Fewest players of a party game, 2 if not set. */
  minPlayers?: number;
  /** Allows entering the total of a visit on the number pad. */
  acceptsTotal?: boolean;
  defaults: C;
  options: Option[];
  /** Fills in random values when a game starts, so that replaying it stays predictable. */
  prepare?(config: C, playerCount: number): C;
  create(config: C, playerCount: number): S;
  /** Applies one input by changing the state. Never called after the game has finished. */
  apply(state: S, config: C, input: Input): void;
  display(state: S, config: C): Display;
  results(state: S, config: C): ResultRow[];
  /** Additional settings that depend on the selected players. */
  Setup?: Component<{ config: C; players: Player[] }, object, 'config'>;
  /** Replaces the default scoreboard. */
  Board?: Component<{ game: S; config: C; players: Player[] }>;
}

export const TARGET_COLOR = '#ffc83d';

export function createBase(playerCount: number): ModeState {
  return {
    current: 0,
    round: 0,
    visit: [],
    log: Array.from({ length: playerCount }, () => []),
    finished: false,
    winners: [],
  };
}

/** Ends the visit, records it in the history and passes the turn to the next player still in the game. */
export function endVisit(state: ModeState, entry: string | number, isIn: (player: number) => boolean = () => true): void {
  state.log[state.current]!.push(entry);
  state.visit = [];
  for (let step = 0; step < state.log.length; step++) {
    state.current++;
    if (state.current === state.log.length) {
      state.current = 0;
      state.round++;
    }
    if (isIn(state.current)) return;
  }
}

/** Ends the game. The visit in progress is recorded in the history if an entry is given. */
export function finish(state: ModeState, winners: number[], entry?: string | number): void {
  if (entry !== undefined) state.log[state.current]!.push(entry);
  state.visit = [];
  state.finished = true;
  state.winners = winners;
}

/** Players with the highest score. More than one means a draw. */
export function leaders(scores: number[]): number[] {
  const best = Math.max(...scores);
  return scores.flatMap((score, player) => (score === best ? [player] : []));
}

export function replayMode<C extends Config, S extends ModeState>(
  mode: Mode<C, S>,
  config: C,
  playerCount: number,
  inputs: readonly Input[],
): S {
  const state = mode.create(config, playerCount);
  for (const input of inputs) if (!state.finished) mode.apply(state, config, input);
  return state;
}

/** Darts of a visit as text for the history, such as "D5 0 D5". */
export function dartsText(darts: Dart[]): string {
  return darts.map(dartLabel).join(' ');
}

export function percent(part: number, whole: number): string {
  return whole === 0 ? '–' : `${Math.round((part / whole) * 100)}%`;
}

/** Whether saved settings have the same types as the defaults. Settings added since then may be missing. */
export function isConfigOf(defaults: Config, value: unknown): value is Config {
  if (typeof value !== 'object' || value === null) return false;
  return Object.entries(defaults).every(([key, expected]) => {
    const actual = (value as Config)[key];
    if (actual === undefined) return true;
    if (Array.isArray(expected)) return Array.isArray(actual) && actual.every((item) => typeof item === 'number');
    return typeof actual === typeof expected;
  });
}
