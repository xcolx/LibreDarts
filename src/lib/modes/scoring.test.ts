import { describe, expect, it } from 'vitest';
import type { Input } from '../games/x01';
import { replayMode } from './mode';
import { highScore, scoreTraining } from './scoring';

const total = (points: number): Input => ({ type: 'total', points, darts: 3 });
const t20: Input = { type: 'dart', dart: { number: 20, multiplier: 3 } };

describe('Score training and High Score', () => {
  it('adds up darts and totals', () => {
    const state = replayMode(scoreTraining, { rounds: 5 }, 1, [t20, t20, t20, total(41), t20]);
    expect(state).toMatchObject({ points: [221], darts: [6], round: 2, finished: false });
    expect(scoreTraining.display(state, { rounds: 5 }).players[0]!.score).toBe(281);
  });

  it('ends after the last round without a winner in practice', () => {
    const state = replayMode(scoreTraining, { rounds: 2 }, 1, [total(60), total(100), total(180)]);
    expect(state).toMatchObject({ points: [160], finished: true, winners: [], log: [[60, 100]] });
  });

  it('lets everyone finish the round and allows a draw', () => {
    expect(replayMode(highScore, { rounds: 1 }, 2, [total(60)]).finished).toBe(false);
    expect(replayMode(highScore, { rounds: 1 }, 2, [total(60), total(61)]).winners).toEqual([1]);
    expect(replayMode(highScore, { rounds: 1 }, 2, [total(60), total(60)]).winners).toEqual([0, 1]);
  });
});
