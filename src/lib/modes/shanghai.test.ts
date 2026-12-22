import { describe, expect, it } from 'vitest';
import { MISS, type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { replayMode } from './mode';
import { shanghai } from './shanghai';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const miss: Input = { type: 'dart', dart: MISS };
const run = (inputs: Input[], rounds = 20) => replayMode(shanghai, { rounds }, 1, inputs);

describe('Shanghai', () => {
  it('scores only the number of the round', () => {
    const state = run([dart(1), dart(20, 3), dart(1, 3), dart(1), dart(2, 2)]);
    expect(state).toMatchObject({ points: 8, hits: 3, round: 1, log: [[4]] });
    expect(shanghai.display(state, { rounds: 20 })).toMatchObject({ value: 2, players: [{ score: 8 }] });
  });

  it('counts a Shanghai in any order and plays on', () => {
    const state = run([dart(1, 3), dart(1), dart(1, 2)]);
    expect(state).toMatchObject({ shanghais: 1, points: 6, finished: false, round: 1 });
  });

  it('does not count a Shanghai with a repeated or wrong segment', () => {
    expect(run([dart(1), dart(1), dart(1, 3)]).shanghais).toBe(0);
    expect(run([dart(1), dart(1, 2), dart(2, 3)]).shanghais).toBe(0);
  });

  it('ends after the last number', () => {
    const misses = Array<Input>(18).fill(miss);
    expect(run(misses, 7).finished).toBe(false);
    const state = run([...misses, dart(7), dart(7, 2), dart(7, 3)], 7);
    expect(state).toMatchObject({ finished: true, winners: [], points: 42 });
    expect(shanghai.results(state, { rounds: 7 }).map((row) => row.values[0])).toEqual([42, 1, 3, '14%']);
    expect(run(Array<Input>(60).fill(miss)).finished).toBe(true);
  });
});
