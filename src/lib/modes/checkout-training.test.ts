import { describe, expect, it } from 'vitest';
import { MISS, type Multiplier } from '../darts';
import { findCheckout } from '../games/checkout';
import type { Input } from '../games/x01';
import { checkoutTraining } from './checkout-training';
import { replayMode } from './mode';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const miss: Input = { type: 'dart', dart: MISS };
const config = (...targets: number[]) => ({ rounds: targets.length, range: 'easy' as const, targets });
const run = (targets: number[], inputs: Input[]) => replayMode(checkoutTraining, config(...targets), 1, inputs);

describe('Checkout training', () => {
  it.each([
    ['easy', 2, 40],
    ['medium', 41, 100],
    ['hard', 101, 170],
  ] as const)('prepares %s scores that can be finished', (range, min, max) => {
    const before = { rounds: 200, range, targets: [1, 2, 3] };
    const { targets } = checkoutTraining.prepare!(before, 1);
    expect(targets).toHaveLength(200);
    targets.forEach((score, i) => {
      expect(score).toBeGreaterThanOrEqual(min);
      expect(score).toBeLessThanOrEqual(max);
      expect(findCheckout(score, 3, 'double')).not.toBeNull();
      expect(score).not.toBe(targets[i - 1]);
    });
    expect(checkoutTraining.prepare!(before, 1).targets).not.toEqual(targets);
    expect(before.targets).toEqual([1, 2, 3]);
  });

  it('wins the round at once with a double or the bullseye', () => {
    expect(run([40, 32], [dart(20, 2)])).toMatchObject({ checkouts: [40], round: 1, visit: [], log: [['40 ✓']] });
    expect(run([50, 32], [dart(25, 2)]).checkouts).toEqual([50]);
  });

  it.each([
    ['below 0', 10, dart(20)],
    ['exactly 1', 21, dart(20)],
    ['0 with a single', 20, dart(20)],
    ['0 with a treble', 30, dart(10, 3)],
    ['0 with the outer bull', 25, dart(25)],
  ])('ends the round when bust: %s', (_, target, input) => {
    expect(run([target, 32], [input])).toMatchObject({ checkouts: [], round: 1, visit: [], log: [[`${target} ✗`]] });
  });

  it('shows what is left and ends after three darts', () => {
    const state = run([81, 32], [dart(19, 3), miss]);
    expect(checkoutTraining.display(state, config(81, 32)).value).toBe(24);
    expect(run([81, 32], [dart(19, 3), miss, miss])).toMatchObject({ round: 1, log: [['81 ✗']] });
    expect(run([81, 32], [dart(19, 3), miss, dart(12, 2)])).toMatchObject({ round: 1, log: [['81 ✓']] });
  });

  it('ends after the last round', () => {
    const results = (state: ReturnType<typeof run>) =>
      checkoutTraining.results(state, config(40, 2)).map((row) => row.values[0]);
    const state = run([40, 2], [dart(20, 2), dart(2)]);
    expect(state).toMatchObject({ finished: true, winners: [] });
    expect(results(state)).toEqual(['1 / 2', '50%', 40, 2]);
    expect(results(run([40, 2], [dart(20), dart(20), dart(2)]))).toEqual(['0 / 2', '0%', '–', 3]);
  });
});
