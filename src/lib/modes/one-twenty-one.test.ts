import { describe, expect, it } from 'vitest';
import { MISS, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { replayMode } from './mode';
import { oneTwentyOne } from './one-twenty-one';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const miss: Input = { type: 'dart', dart: MISS };
const misses = (count: number) => Array<Input>(count).fill(miss);
const config = (rounds = 10, onFail: 'down' | 'reset' = 'down') => ({ rounds, onFail });
const run = (inputs: Input[], settings = config()) => replayMode(oneTwentyOne, settings, 1, inputs);

/** 121 with three darts. */
const checkout121 = [dart(20, 3), dart(11, 3), dart(14, 2)];

describe('121', () => {
  it('goes up by one after a checkout', () => {
    expect(run(checkout121)).toMatchObject({ target: 122, rest: 122, turn: 0, round: 1, checkouts: [121], log: [['121 ✓']] });
  });

  it('carries the score over three turns', () => {
    const state = run([dart(20, 3), miss, miss, dart(20), dart(1)]);
    expect(state).toMatchObject({ rest: 61, turn: 1, round: 0 });
    expect(oneTwentyOne.display(state, config()).value).toBe(40);
    // The ninth dart still counts.
    const last = run([dart(20, 3), miss, miss, dart(20), dart(1), miss, miss, miss, dart(20, 2)]);
    expect(last).toMatchObject({ checkouts: [121], round: 1, darts: 9 });
  });

  it('goes down by one or back to 121 after nine darts', () => {
    expect(run(misses(8))).toMatchObject({ round: 0, turn: 2 });
    expect(run(misses(9))).toMatchObject({ target: 120, rest: 120, round: 1, log: [['121 ✗']] });
    expect(run([...checkout121, ...misses(9)], config(10, 'reset'))).toMatchObject({ target: 121, round: 2 });
  });

  it.each([
    ['below 0', dart(20, 3)],
    ['exactly 1', dart(20)],
    ['0 without a double', dart(7, 3)],
  ])('only ends the turn when bust: %s', (_, input) => {
    // Leaves 21 after the first turn.
    const state = run([dart(20, 3), dart(20, 2), miss, input]);
    expect(state).toMatchObject({ rest: 21, turn: 2, round: 0, visit: [] });
  });

  it('ends after the last round', () => {
    const state = run([...checkout121, ...misses(9)], config(2));
    expect(state).toMatchObject({ finished: true, winners: [] });
    expect(oneTwentyOne.results(state, config(2)).map(({ values }) => values[0])).toEqual(['1 / 2', '50%', 121, 12]);
  });
});
