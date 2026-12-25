import { dartScore, type Dart } from '../darts';
import { canFinishWith, findCheckout, type OutRule } from './checkout';

export type InRule = 'straight' | 'double';

export interface X01Config {
  start: number;
  inRule: InRule;
  outRule: OutRule;
  /** Legs needed to win a set. */
  legs: number;
  /** Sets needed to win the match. */
  sets: number;
  /** The others play on for the remaining places once someone has won. Missing in older saved games. */
  finishPlaying?: boolean;
}

/**
 * One thing the user entered. A match is stored as its list of inputs and the
 * state is always replayed from them, so undo simply removes the last input.
 */
export type Input =
  | { type: 'dart'; dart: Dart }
  /** Total of a whole visit. `darts` is how many were thrown, below 3 only when finishing. */
  | { type: 'total'; points: number; darts: number; bust?: boolean }
  /** Answer to a question some modes ask, such as who is out. Not used in x01. */
  | { type: 'player'; player: number };

export interface X01PlayerState {
  remaining: number;
  isIn: boolean;
  legs: number;
  sets: number;
  /** Points and darts of all completed visits in the match. */
  points: number;
  darts: number;
  legDarts: number;
  lastVisit: number | null;
  bestVisit: number;
  bestFinish: number;
  count180: number;
}

/** One completed visit, for the history of the game. */
export interface X01Visit {
  player: number;
  setIndex: number;
  legIndex: number;
  points: number;
  /** What the player still needed afterwards. */
  remaining: number;
  bust: boolean;
}

export type X01Event =
  | { type: 'bust'; player: number }
  /** `place` means that the player is done, but the others play on. */
  | { type: 'leg' | 'set' | 'place' | 'match'; player: number; darts: number };

export interface X01State {
  players: X01PlayerState[];
  current: number;
  /** Player who threw first in this leg. */
  starter: number;
  /** Legs played in the current set and sets played, both counted from 0. */
  legIndex: number;
  setIndex: number;
  /** Darts of the visit in progress. */
  visit: Dart[];
  /** All completed visits of the match, oldest first. */
  history: X01Visit[];
  winner: number | null;
  /** Players who are done, best first. Only complete when playing for all places. */
  ranking: number[];
  finished: boolean;
  /** What the most recent input caused, if anything notable. */
  event: X01Event | null;
}

const IMPOSSIBLE_TOTALS = new Set([163, 166, 169, 172, 173, 175, 176, 178, 179]);

export function isPossibleTotal(points: number): boolean {
  return Number.isInteger(points) && points >= 0 && points <= 180 && !IMPOSSIBLE_TOTALS.has(points);
}

export function createState(config: X01Config, playerCount: number): X01State {
  return {
    players: Array.from({ length: playerCount }, () => ({
      remaining: config.start,
      isIn: config.inRule === 'straight',
      legs: 0,
      sets: 0,
      points: 0,
      darts: 0,
      legDarts: 0,
      lastVisit: null,
      bestVisit: 0,
      bestFinish: 0,
      count180: 0,
    })),
    current: 0,
    starter: 0,
    legIndex: 0,
    setIndex: 0,
    visit: [],
    history: [],
    winner: null,
    ranking: [],
    finished: false,
    event: null,
  };
}

export function replay(config: X01Config, playerCount: number, inputs: readonly Input[]): X01State {
  const state = createState(config, playerCount);
  for (const input of inputs) apply(state, config, input);
  return state;
}

/** Points the visit in progress has scored so far, respecting the in rule. */
export function visitPoints(state: X01State): number {
  let isIn = state.players[state.current]!.isIn;
  let points = 0;
  for (const dart of state.visit) {
    isIn ||= dart.multiplier === 2 && dart.number > 0;
    if (isIn) points += dartScore(dart);
  }
  return points;
}

/** What the current player still needs, including the darts already thrown in this visit. */
export function liveRemaining(state: X01State): number {
  return state.players[state.current]!.remaining - visitPoints(state);
}

export function average(player: X01PlayerState): number {
  return player.darts === 0 ? 0 : (player.points / player.darts) * 3;
}

export type TotalCheck =
  | { type: 'ok' }
  | { type: 'impossible' }
  | { type: 'bust' }
  /** The total finishes the leg. `minDarts` is the fewest darts it can take. */
  | { type: 'finish'; minDarts: number };

/** Tells what entering `points` for the whole visit would mean. */
export function checkTotal(state: X01State, config: X01Config, points: number): TotalCheck {
  if (!isPossibleTotal(points)) return { type: 'impossible' };
  const player = state.players[state.current]!;
  const rest = player.remaining - points;
  if (isBust(rest, config.outRule)) return { type: 'bust' };
  if (rest > 0) return { type: 'ok' };
  const minDarts = findCheckout(player.remaining, 3, config.outRule)?.length;
  return minDarts ? { type: 'finish', minDarts } : { type: 'bust' };
}

function isBust(rest: number, rule: OutRule): boolean {
  return rest < 0 || (rest === 1 && rule !== 'straight');
}

function apply(state: X01State, config: X01Config, input: Input): void {
  if (state.finished || input.type === 'player') return;
  state.event = null;
  const player = state.players[state.current]!;

  if (input.type === 'total') {
    state.visit = [];
    if (input.bust) return endVisit(state, 0, input.darts, true);
    if (input.points > 0) player.isIn = true;
    if (input.points === player.remaining) return winLeg(state, config, input.points, input.darts);
    return endVisit(state, input.points, input.darts, false);
  }

  state.visit.push(input.dart);
  const points = visitPoints(state);
  const rest = player.remaining - points;
  const thrown = state.visit.length;

  if (rest === 0 && canFinishWith(input.dart, config.outRule)) return winLeg(state, config, points, thrown);
  if (rest === 0 || isBust(rest, config.outRule)) return endVisit(state, 0, thrown, true);
  if (thrown === 3) {
    player.isIn ||= state.visit.some((dart) => dart.multiplier === 2 && dart.number > 0);
    endVisit(state, points, thrown, false);
  }
}

function recordVisit(state: X01State, points: number, darts: number, bust: boolean): void {
  const player = state.players[state.current]!;
  player.remaining -= points;
  player.points += points;
  player.darts += darts;
  player.legDarts += darts;
  player.lastVisit = points;
  player.bestVisit = Math.max(player.bestVisit, points);
  if (points === 180) player.count180++;
  state.history.push({
    player: state.current,
    setIndex: state.setIndex,
    legIndex: state.legIndex,
    points,
    remaining: player.remaining,
    bust,
  });
  state.visit = [];
}

/** The given player, or the next one who is still playing. */
function firstPlaying(state: X01State, player: number): number {
  let index = player % state.players.length;
  while (state.ranking.includes(index)) index = (index + 1) % state.players.length;
  return index;
}

function endVisit(state: X01State, points: number, darts: number, bust: boolean): void {
  recordVisit(state, points, darts, bust);
  if (bust) state.event = { type: 'bust', player: state.current };
  state.current = firstPlaying(state, state.current + 1);
}

function winLeg(state: X01State, config: X01Config, points: number, darts: number): void {
  const index = state.current;
  const player = state.players[index]!;
  recordVisit(state, points, darts, false);
  player.bestFinish = Math.max(player.bestFinish, points);
  player.legs++;

  const legDarts = player.legDarts;
  const wonSet = player.legs >= config.legs;
  if (wonSet) player.sets++;

  if (player.sets >= config.sets) {
    state.winner ??= index;
    state.ranking.push(index);
    const others = state.players.flatMap((_, other) => (state.ranking.includes(other) ? [] : [other]));
    if (config.finishPlaying && others.length > 1) {
      // The leg goes on without this player.
      state.event = { type: 'place', player: index, darts: legDarts };
      state.current = firstPlaying(state, index + 1);
      return;
    }
    if (config.finishPlaying) state.ranking.push(...others);
    state.finished = true;
    state.event = { type: 'match', player: index, darts: legDarts };
    return;
  }

  state.event = { type: wonSet ? 'set' : 'leg', player: index, darts: legDarts };
  if (wonSet) {
    state.setIndex++;
    state.legIndex = 0;
  } else {
    state.legIndex++;
  }
  // The first throw rotates every leg, and every set is opened by the next player.
  state.starter = firstPlaying(state, state.setIndex + state.legIndex);
  state.current = state.starter;
  for (const [other, each] of state.players.entries()) {
    if (state.ranking.includes(other)) continue;
    if (wonSet) each.legs = 0;
    each.remaining = config.start;
    each.isIn = config.inRule === 'straight';
    each.legDarts = 0;
    each.lastVisit = null;
  }
}
