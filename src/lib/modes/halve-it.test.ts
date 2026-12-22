import { describe, expect, it } from 'vitest';
import { BULL, MISS, OUTER_BULL, type Dart, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { halveIt } from './halve-it';
import { replayMode } from './mode';

const throwDart = (dart: Dart): Input => ({ type: 'dart', dart });
const dart = (number: number, multiplier: Multiplier = 1) => throwDart({ number, multiplier });
const miss = throwDart(MISS);
const rounds = (count: number) => Array<Input>(count * 3).fill(miss);
const run = (inputs: Input[], players = 1) => replayMode(halveIt, {}, players, inputs);
/** Points after halving 40 in every round before, plus one visit. */
const after = (count: number, ...visit: Input[]) => run([...rounds(count), ...visit]).points[0];

describe('Halve It', () => {
  it('adds every dart on the target', () => {
    const state = run([dart(15), dart(15, 3), dart(20)], 2);
    expect(state).toMatchObject({ current: 1, points: [100, 40], log: [['+60'], []] });
  });

  it('halves and rounds up when all darts miss', () => {
    const state = run(rounds(4));
    expect(state).toMatchObject({ points: [3], halved: [4], log: [['½', '½', '½', '½']] });
  });

  it('accepts any double including the bullseye in round 3', () => {
    expect(after(2, dart(3, 2), throwDart(BULL), dart(20, 3))).toBe(10 + 56);
    expect(after(2, dart(20), dart(20, 3), throwDart(OUTER_BULL))).toBe(5);
  });

  it('accepts any treble in round 6', () => {
    expect(after(5, dart(3, 3), dart(20, 2), throwDart(BULL))).toBe(2 + 9);
  });

  it('counts both parts of the bull in the last round', () => {
    expect(after(8, throwDart(OUTER_BULL), throwDart(BULL), miss)).toBe(1 + 75);
  });

  it('shows the target and the points of the visit in progress', () => {
    const display = (inputs: Input[]) => halveIt.display(run(inputs), {});
    expect(display([dart(15)]).players[0]!.score).toBe(55);
    const values = Array.from({ length: 9 }, (_, round) => display(rounds(round)).value);
    expect(values).toEqual(['15', '16', 'D', '17', '18', 'T', '19', '20', 'Bull']);
    expect(display(rounds(2)).marks).toHaveLength(21);
    expect(display(rounds(5)).marks).toHaveLength(20);
  });

  it('ends after everyone has played nine rounds and allows a draw', () => {
    expect(run(rounds(17), 2).finished).toBe(false);
    expect(run(rounds(18), 2)).toMatchObject({ finished: true, winners: [0, 1] });
    const state = run([...rounds(17), throwDart(BULL), miss, miss], 2);
    expect(state).toMatchObject({ finished: true, winners: [1] });
    expect(halveIt.results(state, {}).map(({ values }) => values)).toEqual([
      [1, 51],
      [9, 8],
      [0, 50],
      [0, 1],
      ['0%', '4%'],
    ]);
  });
});
