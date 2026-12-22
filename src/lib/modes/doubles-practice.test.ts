import { describe, expect, it } from 'vitest';
import { MISS, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { doublesPractice } from './doubles-practice';
import { replayMode } from './mode';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const miss: Input = { type: 'dart', dart: MISS };
const run = (inputs: Input[]) => replayMode(doublesPractice, {}, 1, inputs);
const upToBull = Array.from({ length: 20 }, (_, i) => dart(i + 1, 2));

describe('Doubles practice', () => {
  it('moves on within a visit but stays until the double is hit', () => {
    const state = run([dart(1, 2), dart(2), dart(2, 2), dart(4, 2)]);
    expect(state).toMatchObject({ completed: 2, darts: 4, round: 1, log: [['D1 2 D2']] });
    expect(doublesPractice.display(state, {})).toMatchObject({ value: 'D3', marks: [{ number: 3, multipliers: [2] }] });
  });

  it('needs the bullseye at the end, not the outer bull', () => {
    const state = run([...upToBull, dart(25)]);
    expect(state).toMatchObject({ completed: 20, finished: false });
    expect(doublesPractice.display(state, {}).value).toBe('BULL');
  });

  it('ends as soon as the bullseye is hit', () => {
    const state = run([miss, ...upToBull, dart(25, 2), miss]);
    expect(state).toMatchObject({ completed: 21, darts: 22, finished: true, winners: [] });
    expect(state.log[0]!.at(-1)).toBe('BULL');
    expect(doublesPractice.display(state, {}).players[0]!.score).toBe(21);
    expect(doublesPractice.results(state, {}).map((row) => row.values[0])).toEqual([22, '95%']);
  });
});
