import { describe, expect, it } from 'vitest';
import { BULL, MISS, OUTER_BULL, type Dart, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { cricket, type CricketConfig } from './cricket';
import { isConfigOf, replayMode } from './mode';

const throwDart = (dart: Dart): Input => ({ type: 'dart', dart });
const dart = (number: number, multiplier: Multiplier = 1) => throwDart({ number, multiplier });
const miss = throwDart(MISS);
const pass = [miss, miss, miss];
const run = (inputs: Input[], players = 2, config: Partial<CricketConfig> = {}) =>
  replayMode(cricket, Object.assign({}, cricket.defaults, config), players, inputs);
const results = (inputs: Input[]) => cricket.results(run(inputs), cricket.defaults).map(({ values }) => values);

/** Closes 20 to 15 in two visits, with the opponent missing in between. */
const closeNumbers = [dart(20, 3), dart(19, 3), dart(18, 3), ...pass, dart(17, 3), dart(16, 3), dart(15, 3), ...pass];

describe('Cricket', () => {
  it('counts marks by multiplier and ignores other numbers', () => {
    const state = run([dart(20), dart(19, 2), dart(14, 3)]);
    expect(state).toMatchObject({ current: 1, points: [0, 0], totalMarks: [3, 0], log: [['20 D19 T14'], []] });
    expect(state.marks[0]).toEqual([1, 2, 0, 0, 0, 0, 0]);
  });

  it('counts the outer bull once and the bullseye twice', () => {
    expect(run([throwDart(OUTER_BULL)]).marks[0]![6]).toBe(1);
    const state = run([throwDart(BULL), throwDart(BULL)]);
    expect(state.marks[0]![6]).toBe(3);
    expect(state.points).toEqual([25, 0]);
  });

  it('closes and scores with the same dart', () => {
    const state = run([dart(20, 2), dart(20, 3)]);
    expect(state.marks[0]![0]).toBe(3);
    expect(state).toMatchObject({ points: [40, 0], visitMarks: 5 });
  });

  it('scores only while an opponent has the number open', () => {
    const both = [dart(20, 3), miss, miss, dart(20, 3), miss, miss];
    expect(run([...both, dart(20, 3)])).toMatchObject({ points: [0, 0], visitMarks: 0, totalMarks: [3, 3] });
    expect(run([...both, ...pass, dart(20)], 3).points).toEqual([20, 0, 0]);
  });

  it('gives the points to every opponent with an open number in cut-throat', () => {
    const inputs = [dart(20, 3), miss, miss, dart(20, 3), dart(20), miss];
    expect(run(inputs, 4, { cutThroat: true }).points).toEqual([0, 0, 20, 20]);
  });

  it('wins during a visit, also with equal points', () => {
    const state = run([...closeNumbers, throwDart(BULL), throwDart(OUTER_BULL)]);
    expect(state).toMatchObject({ finished: true, winners: [0], points: [0, 0] });
    expect(state.log[0]).toHaveLength(3);
  });

  it('plays on after closing everything until nobody has more points', () => {
    const behind = [...pass, dart(20, 3), dart(20), miss, ...closeNumbers, throwDart(BULL), throwDart(OUTER_BULL)];
    expect(run(behind)).toMatchObject({ finished: false, points: [0, 20] });
    expect(run([...behind, dart(19)])).toMatchObject({ finished: false, current: 1, points: [19, 20] });
    expect(run([...behind, dart(19), ...pass, dart(19)])).toMatchObject({ finished: true, winners: [0] });
  });

  it('needs the lowest score in cut-throat', () => {
    const behind = [...pass, dart(20, 3), dart(20), miss, ...closeNumbers, throwDart(BULL), throwDart(OUTER_BULL)];
    expect(run(behind, 2, { cutThroat: true })).toMatchObject({ finished: false, points: [20, 0] });
    expect(run([...behind, dart(19, 2)], 2, { cutThroat: true })).toMatchObject({ finished: true, winners: [0], points: [20, 38] });
  });

  it('marks the numbers that are still worth hitting', () => {
    const targets = (inputs: Input[]) =>
      cricket.display(run(inputs), cricket.defaults).marks!.map(({ number }) => number);
    expect(targets([dart(20, 3)])).toContain(20);
    expect(targets([dart(20, 3), miss, miss, dart(20, 3)])).toEqual([19, 18, 17, 16, 15, 25]);
  });

  it('leaves out the bull', () => {
    const config = { ...cricket.defaults, noBull: true };
    const state = run([throwDart(BULL)], 2, config);
    expect(state).toMatchObject({ points: [0, 0], totalMarks: [0, 0], visitMarks: 0 });
    expect(cricket.display(state, config).marks!.map(({ number }) => number)).toEqual([20, 19, 18, 17, 16, 15]);
    const won = run(closeNumbers, 2, config);
    expect(won).toMatchObject({ finished: true, winners: [0] });
    expect(cricket.results(won, config)[1]!.values).toEqual(['6 / 6', '0 / 6']);
  });

  it('closes with fewer hits and scores the rest', () => {
    expect(run([dart(20), dart(20)], 2, { hits: 1 })).toMatchObject({ points: [20, 0], visitMarks: 2 });
    expect(run([dart(20, 3)], 2, { hits: 1 }).points).toEqual([40, 0]);
    expect(run([dart(20), dart(20)], 2, { hits: 2 }).points).toEqual([0, 0]);
    expect(run([dart(20, 3)], 2, { hits: 2 }).points).toEqual([20, 0]);
    const singles = [dart(20), dart(19), dart(18), ...pass, dart(17), dart(16), dart(15)];
    expect(run(singles, 2, { hits: 1 }).finished).toBe(false);
    expect(run(singles, 2, { hits: 1, noBull: true })).toMatchObject({ finished: true, winners: [0] });
  });

  it('accepts settings saved before an option was added', () => {
    expect(isConfigOf(cricket.defaults, { cutThroat: true })).toBe(true);
    expect(isConfigOf(cricket.defaults, { cutThroat: true, hits: '3' })).toBe(false);
  });

  it('sums up the game', () => {
    expect(results([...closeNumbers, throwDart(BULL), throwDart(BULL)])).toEqual([
      [25, 0],
      ['7 / 7', '0 / 7'],
      ['7.3', '0.0'],
      [8, 6],
    ]);
  });
});
