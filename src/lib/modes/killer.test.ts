import { describe, expect, it } from 'vitest';
import { BULL, MISS, OUTER_BULL, type Dart, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { fillNumbers, killer, playerColor, type KillerConfig } from './killer';
import { replayMode } from './mode';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const other = (dart: Dart): Input => ({ type: 'dart', dart });
const miss = other(MISS);
const pass = [miss, miss, miss];

/** Player 0 has the 1, player 1 the 2 and so on. */
const configFor = (players: number, changes: Partial<KillerConfig> = {}): KillerConfig => ({
  ...killer.defaults,
  numbers: Array.from({ length: players }, (_, i) => i + 1),
  ...changes,
});
const run = (inputs: Input[], players = 2, changes: Partial<KillerConfig> = {}) =>
  replayMode(killer, configFor(players, changes), players, inputs);
const values = (inputs: Input[], players: number) =>
  killer.results(run(inputs, players), configFor(players)).map((row) => row.values);

describe('Killer', () => {
  it('starts everyone without lives and still in the game', () => {
    expect(run([])).toMatchObject({ lives: [0, 0], out: [false, false], finished: false });
  });

  it('collects lives by segment, up to the maximum', () => {
    expect(run([dart(1)]).lives).toEqual([1, 0]);
    expect(run([dart(1, 2)]).lives).toEqual([2, 0]);
    expect(run([dart(1, 2), dart(1, 3)]).lives).toEqual([3, 0]);
  });

  it('counts every hit as one when not counting by segment', () => {
    expect(run([dart(1, 3), dart(1, 2)], 2, { bySegment: false }).lives).toEqual([2, 0]);
  });

  it('ignores misses, the bull and numbers nobody has', () => {
    const state = run([other(OUTER_BULL), other(BULL), dart(20, 3)], 2, { chaos: true });
    expect(state).toMatchObject({ lives: [0, 0], marks: [0, 0], current: 1 });
  });

  it('makes a killer immediately, within the same visit', () => {
    const state = run([...pass, dart(2, 2), ...[miss, miss], dart(1, 3), dart(2)]);
    expect(state).toMatchObject({ lives: [3, 1], current: 0 });
  });

  it('needs lives below zero to knock a player out', () => {
    const lives = [...pass, dart(2), miss, miss];
    expect(run([...lives, dart(1, 3), dart(2)])).toMatchObject({ lives: [3, 0], out: [false, false], kills: [0, 0] });
    expect(run([...lives, dart(1, 3), dart(2, 2)])).toMatchObject({ lives: [3, 0], out: [false, true], kills: [1, 0] });
  });

  it('ends the killer status of a player who loses a life', () => {
    const state = run([dart(1, 3), miss, miss, dart(2, 3), dart(1), miss, dart(2)]);
    expect(state).toMatchObject({ lives: [2, 3], current: 0 });
  });

  it('ignores the own number of a killer unless backfire is on', () => {
    expect(run([dart(1, 3), dart(1, 2)])).toMatchObject({ lives: [3, 0], marks: [3, 0] });
    expect(run([dart(1, 3), dart(1, 2)], 2, { backfire: true })).toMatchObject({ lives: [1, 0], marks: [3, 0] });
    // No longer a killer, so the next dart does not hurt anyone.
    expect(run([dart(1, 3), dart(1), dart(2)], 2, { backfire: true })).toMatchObject({ lives: [2, 0], finished: false });
    // Never below zero, and never out by the own hand.
    const state = run([dart(1, 2), dart(1, 3)], 2, { backfire: true, lives: 2 });
    expect(state).toMatchObject({ lives: [0, 0], out: [false, false] });
  });

  it('ignores the numbers of others before being a killer unless chaos is on', () => {
    expect(run([dart(2, 2)]).lives).toEqual([0, 0]);
    expect(run([dart(2, 2), dart(2, 2)], 2, { chaos: true })).toMatchObject({ lives: [0, 3], marks: [0, 0] });
  });

  it('skips players who are out and ignores their number', () => {
    const state = run([dart(1, 3), dart(2), dart(2)], 3, { chaos: true });
    expect(state).toMatchObject({ current: 2, lives: [3, 0, 0], out: [false, true, false], marks: [4, 0, 0] });
    const next = replayMode(killer, configFor(3), 3, [dart(1, 3), dart(2), miss, ...pass, ...pass]);
    expect(next).toMatchObject({ current: 2, round: 1, out: [false, true, false] });
  });

  it('lets the last player left win, even within a visit', () => {
    const state = run([dart(1, 3), dart(2)]);
    expect(state).toMatchObject({ finished: true, winners: [0], visit: [], log: [['T1 2'], []] });
  });

  it('shows the own number until the player is a killer', () => {
    const show = (inputs: Input[]) => killer.display(run(inputs, 3), configFor(3));
    expect(show([])).toMatchObject({ value: 1, status: 'Round 1' });
    expect(show([dart(1, 3)]).value).toBe('KILL');
    expect(show([dart(1, 3), dart(2)])).toMatchObject({
      players: [{ score: 3 }, { score: 0, out: true }, { score: 0 }],
      marks: [
        { number: 1, color: playerColor(0) },
        { number: 3, color: playerColor(2) },
      ],
    });
  });

  it('reports lives, knocked out players, marks per round and darts', () => {
    const inputs = [dart(1), miss, miss, ...pass, ...pass, dart(1, 2), dart(2), dart(3)];
    expect(values(inputs, 3)).toEqual([
      [3, 0, 0],
      [2, 0, 0],
      ['2.50', '0.00', '0.00'],
      [6, 3, 3],
    ]);
    // Players knocked out before their first visit.
    expect(values([dart(1, 3), dart(2)], 2)[2]).toEqual(['4.00', '0.00']);
  });
});

describe('Killer numbers', () => {
  const prepare = (config: Partial<KillerConfig>, players: number) =>
    killer.prepare!(configFor(0, config), players).numbers;

  it('draws new distinct random numbers every time', () => {
    const draws = Array.from({ length: 20 }, () => prepare({ numbers: [1, 2, 3, 4, 5, 6] }, 6));
    for (const numbers of draws) {
      expect(new Set(numbers).size).toBe(6);
      expect(numbers.every((number) => number >= 1 && number <= 20)).toBe(true);
    }
    expect(new Set(draws.map(String)).size).toBeGreaterThan(1);
    expect(new Set(prepare({}, 20)).size).toBe(20);
  });

  it('keeps chosen numbers and repairs the others', () => {
    expect(prepare({ assignment: 'manual', numbers: [20, 7, 3] }, 3)).toEqual([20, 7, 3]);
    expect(prepare({ assignment: 'manual', numbers: [20, 20, 25, 1.5, 1] }, 6)).toEqual([20, 2, 3, 4, 1, 5]);
    expect(prepare({ assignment: 'manual', numbers: [5, 6, 7] }, 2)).toEqual([5, 6]);
  });

  it('repeats numbers only with more than 20 players', () => {
    for (const numbers of [prepare({}, 25), fillNumbers([], 25)]) {
      expect(numbers).toHaveLength(25);
      expect(new Set(numbers).size).toBe(20);
    }
  });

  it('can still finish when players share a number', () => {
    expect(run([dart(1, 3), dart(1)], 2, { numbers: [1, 1] })).toMatchObject({ finished: true, winners: [0] });
  });
});
