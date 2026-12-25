import { describe, expect, it } from 'vitest';
import { type Multiplier } from '../darts';
import type { Input } from '../games/x01';
import { knockback } from './knockback';
import { replayMode } from './mode';

const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const total = (points: number): Input => ({ type: 'total', points, darts: 3 });
const run = (inputs: Input[], players = 2, target = 301) => replayMode(knockback, { target }, players, inputs);

describe('Knockback', () => {
  it('sends a player back to zero when landing on their score', () => {
    const state = run([total(60), total(20), total(5), total(40)], 2);
    expect(state.points).toEqual([65, 60]);
    const hit = run([total(60), total(20), total(5), total(45)], 2);
    expect(hit).toMatchObject({ points: [0, 65], knockbacks: [0, 1], knocked: [1, 0], log: [[60, '5 → 0'], [20, 45]] });
  });

  it('only counts the score at the end of the turn', () => {
    expect(run([total(20), dart(20), dart(5)]).points).toEqual([20, 0]);
    expect(run([total(20), dart(20), dart(5), dart(1)]).points).toEqual([20, 26]);
    expect(run([total(20), dart(5), dart(5), dart(10)]).points).toEqual([0, 20]);
  });

  it('does not count players who are both on zero', () => {
    expect(run([total(0), total(0)])).toMatchObject({ knockbacks: [0, 0], log: [[0], [0]] });
  });

  it('keeps the old score when going over the target', () => {
    const state = run([total(90), total(1), dart(20)], 2, 100);
    expect(state).toMatchObject({ points: [90, 1], current: 1, visit: [], log: [[90, 'Bust'], [1]] });
    expect(run([total(90), total(1), total(11)], 2, 100).points).toEqual([90, 1]);
  });

  it('wins with any dart that reaches the target exactly', () => {
    expect(run([total(90), total(1), dart(10)], 2, 100)).toMatchObject({ finished: true, winners: [0], points: [100, 1] });
    expect(run([total(90), total(1), total(10)], 2, 100)).toMatchObject({ finished: true, winners: [0] });
  });

  it('shows how far ahead the others are', () => {
    const stats = (inputs: Input[]) => knockback.display(run(inputs), { target: 301 }).players.map((row) => row.stats);
    expect(stats([total(60), dart(20)])).toEqual([['40 ahead', 'Last 60'], ['Rest 281']]);
  });
});
