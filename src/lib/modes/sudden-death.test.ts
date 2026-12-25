import { describe, expect, it } from 'vitest';
import type { Input } from '../games/x01';
import { replayMode } from './mode';
import { suddenDeath } from './sudden-death';

const dart = (number: number): Input => ({ type: 'dart', dart: { number, multiplier: 1 } });
const totals = (...points: number[]) => points.map((each): Input => ({ type: 'total', points: each, darts: 3 }));
const pick = (player: number): Input => ({ type: 'player', player });
const run = (inputs: Input[], tie: 'safe' | 'bull' = 'safe', players = 3) =>
  replayMode(suddenDeath, { tie }, players, inputs);

describe('Sudden Death', () => {
  it('eliminates the lowest score once everyone has thrown', () => {
    expect(run(totals(10, 60))).toMatchObject({ out: [], round: 0, current: 2 });
    expect(run([...totals(60, 40), dart(1), dart(2), dart(3)])).toMatchObject({ out: [2], round: 1, current: 0 });
  });

  it('skips players who are out, also at the start of a round', () => {
    expect(run(totals(10, 60, 40))).toMatchObject({ out: [0], round: 1, current: 1 });
    expect(run(totals(60, 10, 40, 60))).toMatchObject({ out: [1], round: 1, current: 2 });
  });

  it('ends with one player left', () => {
    const state = run(totals(10, 60, 40, 50, 45));
    expect(state).toMatchObject({ finished: true, winners: [1], out: [0, 2], log: [[10], [60, 50], [40, 45]] });
    expect(suddenDeath.results(state, { tie: 'safe' }).map(({ values }) => values)).toEqual([
      [3, 1, 2],
      [1, 2, 2],
      ['10.0', '55.0', '42.5'],
      [10, 60, 45],
    ]);
  });

  it('keeps everyone in after a tie by default', () => {
    expect(run(totals(20, 60, 20))).toMatchObject({ out: [], tied: [], round: 1, current: 0 });
    // A tie that is not for the lowest score changes nothing.
    expect(run(totals(60, 60, 20)).out).toEqual([2]);
  });

  it('asks who is out after a tie when the bull decides', () => {
    const tie = totals(20, 60, 20);
    const state = run(tie, 'bull');
    expect(state).toMatchObject({ out: [], tied: [0, 2] });
    expect(suddenDeath.display(state, { tie: 'bull' }).question?.players).toEqual([0, 2]);
    // Only a tied player can go out, and nobody can throw before that.
    expect(run([...tie, pick(1), dart(20)], 'bull')).toMatchObject({ out: [], tied: [0, 2], visit: [] });
    expect(run([...tie, pick(0)], 'bull')).toMatchObject({ out: [0], tied: [], round: 1, current: 1 });
    expect(run([...tie, pick(0), ...totals(30, 30), pick(1)], 'bull')).toMatchObject({ finished: true, winners: [2] });
  });
});
