import { describe, expect, it } from 'vitest';
import { MISS, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { aroundTheClock } from './around-the-clock';
import { replayMode } from './mode';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const miss: Input = { type: 'dart', dart: MISS };
const run = (inputs: Input[], players = 1, skip = false, noBull = false) =>
  replayMode(aroundTheClock, { skip, noBull }, players, inputs);

describe('Around the Clock', () => {
  it('moves on only when the current number is hit', () => {
    expect(run([dart(1), dart(3), dart(2)]).progress).toEqual([2]);
  });

  it('passes the turn after three darts', () => {
    const state = run([miss, miss, miss, dart(1)], 2);
    expect(state).toMatchObject({ current: 1, round: 0, progress: [0, 1] });
  });

  it('counts doubles and trebles once unless skipping is on', () => {
    expect(run([dart(1, 3)]).progress).toEqual([1]);
    expect(run([dart(1, 3), dart(4, 2)], 1, true).progress).toEqual([5]);
  });

  it('never skips the bull and wins with it', () => {
    const upTo19 = Array.from({ length: 19 }, (_, i) => dart(i + 1));
    expect(run([...upTo19, dart(20, 3)], 1, true).progress).toEqual([20]);
    const state = run([...upTo19, dart(20), dart(25)]);
    expect(state).toMatchObject({ finished: true, winners: [0], progress: [21], darts: [21] });
  });

  it('ends with the 20 when the bull is left out', () => {
    const upTo18 = Array.from({ length: 18 }, (_, i) => dart(i + 1));
    const state = run([...upTo18, dart(19), dart(20)], 1, false, true);
    expect(state).toMatchObject({ finished: true, winners: [0], progress: [20], darts: [20] });
    expect(aroundTheClock.results(state, { skip: false, noBull: true })[0]!.values).toEqual(['20']);
    // Skipping never jumps over the 20.
    expect(run([...upTo18, dart(19, 3)], 1, true, true)).toMatchObject({ finished: false, progress: [19] });
  });
});
