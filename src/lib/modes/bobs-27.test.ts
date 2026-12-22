import { describe, expect, it } from 'vitest';
import { MISS, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { bobs27 } from './bobs-27';
import { replayMode } from './mode';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const miss: Input = { type: 'dart', dart: MISS };
const run = (inputs: Input[]) => replayMode(bobs27, {}, 1, inputs);
const values = (inputs: Input[]) => bobs27.results(run(inputs), {}).map((row) => row.values[0]);

/** One hit on each of the 20 doubles. */
const upToBull = Array.from({ length: 20 }, (_, i) => [dart(i + 1, 2), miss, miss]).flat();

describe('Bob’s 27', () => {
  it('adds every hit and shows it during the visit', () => {
    const state = run([dart(1, 2), dart(1, 2)]);
    expect(bobs27.display(state, {}).players[0]!.score).toBe(31);
    expect(run([dart(1, 2), dart(1, 2), miss])).toMatchObject({ points: 31, hits: 2, round: 1, log: [['+4']] });
  });

  it('subtracts the double once if all darts miss, also for the single', () => {
    expect(run([dart(1), dart(1, 3), dart(2, 2)])).toMatchObject({ points: 25, hits: 0, log: [['−2']] });
  });

  it('ends without points', () => {
    const misses = Array<Input>(15).fill(miss);
    expect(run(misses.slice(0, 12))).toMatchObject({ points: 7, finished: false });
    expect(run(misses)).toMatchObject({ points: -3, finished: true, winners: [] });
    expect(values(misses)).toEqual([-3, 5, 0, '0%']);
  });

  it('ends at exactly 0', () => {
    // Points are always odd in a real game, so the state is set by hand.
    const state = { ...run([miss, miss]), points: 2 };
    bobs27.apply(state, {}, miss);
    expect(state).toMatchObject({ points: 0, finished: true });
  });

  it('counts only the bullseye in the last round', () => {
    expect(bobs27.display(run(upToBull), {})).toMatchObject({
      status: 'Round 21 of 21',
      value: 'BULL',
      marks: [{ number: 25, multipliers: [2] }],
    });
    expect(run([...upToBull, dart(25), dart(25), dart(25)])).toMatchObject({ points: 397, finished: true });
    expect(run([...upToBull, dart(25), dart(25, 2), miss])).toMatchObject({ points: 497, finished: true, winners: [] });
    expect(values([...upToBull, dart(25, 2), miss, miss])).toEqual([497, 21, 21, '33%']);
  });
});
