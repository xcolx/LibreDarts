import { describe, expect, it } from 'vitest';
import { BULL, MISS, dartLabel, dartScore, type Dart, type Multiplier } from '../darts';
import { canFinishWith, findCheckout } from './checkout';
import { average, checkTotal, isPossibleTotal, liveRemaining, replay, type X01Config, type Input } from './x01';

const base: X01Config = { start: 501, inRule: 'straight', outRule: 'double', legs: 1, sets: 1 };
const dart = (number: number, multiplier: Multiplier = 1): Input => ({ type: 'dart', dart: { number, multiplier } });
const total = (points: number, darts = 3): Input => ({ type: 'total', points, darts });
const miss: Input = { type: 'dart', dart: MISS };
const run = (config: Partial<X01Config>, players: number, inputs: Input[]) =>
  replay({ ...base, ...config }, players, inputs);

describe('x01', () => {
  it('scores three darts and passes the turn', () => {
    const state = run({}, 2, [dart(20, 3), dart(20, 3), dart(20, 3)]);
    expect(state.players[0]).toMatchObject({ remaining: 321, count180: 1, lastVisit: 180, darts: 3 });
    expect(state.current).toBe(1);
  });

  it('shows the live remaining score during a visit', () => {
    expect(liveRemaining(run({}, 1, [dart(20, 3), dart(5)]))).toBe(436);
  });

  it.each([
    ['going below zero', [total(81), dart(19, 3)], 20],
    ['leaving one', [total(81), dart(19)], 20],
    ['reaching zero without a double', [total(81), dart(20)], 20],
  ])('busts when %s', (_, inputs, remaining) => {
    const state = run({ start: 101 }, 1, inputs as Input[]);
    expect(state.event).toEqual({ type: 'bust', player: 0 });
    expect(state.players[0]!.remaining).toBe(remaining);
    expect(state.visit).toEqual([]);
  });

  it('gives back the whole visit on a bust', () => {
    const state = run({ start: 101 }, 1, [total(61), dart(20), dart(10), dart(20)]);
    expect(state.players[0]!.remaining).toBe(40);
  });

  it('wins with a double, and with the bullseye', () => {
    expect(run({ start: 101 }, 2, [total(61), total(0), dart(20, 2)]).winner).toBe(0);
    expect(run({ start: 170 }, 1, [dart(20, 3), dart(20, 3), { type: 'dart', dart: BULL }]).winner).toBe(0);
  });

  it('respects straight and master out', () => {
    expect(run({ start: 20, outRule: 'straight' }, 1, [dart(20)]).winner).toBe(0);
    expect(run({ start: 21, outRule: 'straight' }, 1, [dart(20)]).event).toBeNull();
    expect(run({ start: 60, outRule: 'master' }, 1, [dart(20, 3)]).winner).toBe(0);
    expect(run({ start: 20, outRule: 'master' }, 1, [dart(20)]).event?.type).toBe('bust');
  });

  it('only starts scoring after a double with double in', () => {
    const state = run({ inRule: 'double' }, 1, [dart(20, 3), dart(20, 2), dart(20)]);
    expect(state.players[0]).toMatchObject({ remaining: 441, isIn: true });
    expect(run({ inRule: 'double' }, 1, [dart(20), miss, dart(20, 3)]).players[0]).toMatchObject({
      remaining: 501,
      isIn: false,
    });
  });

  it('does not stay in when the visit that got in busts', () => {
    const state = run({ start: 41, inRule: 'double' }, 1, [dart(20, 2)]);
    expect(state.players[0]).toMatchObject({ remaining: 41, isIn: false });
  });

  it('rotates the first throw every leg and resets scores', () => {
    const state = run({ start: 40, legs: 2 }, 2, [dart(20, 2)]);
    expect(state).toMatchObject({ current: 1, starter: 1, legIndex: 1, winner: null });
    expect(state.players[0]).toMatchObject({ legs: 1, remaining: 40, bestFinish: 40 });
    expect(state.event).toEqual({ type: 'leg', player: 0, darts: 1 });
  });

  it('counts sets and ends the match', () => {
    const config = { start: 40, legs: 1, sets: 2 };
    const first = run(config, 2, [dart(20, 2)]);
    expect(first).toMatchObject({ setIndex: 1, legIndex: 0, current: 1, winner: null });
    expect(first.players[0]).toMatchObject({ sets: 1, legs: 0 });
    expect(run(config, 2, [dart(20, 2), total(0), dart(20, 2)]).winner).toBe(0);
  });

  it('ignores input after the match is over', () => {
    expect(run({ start: 40 }, 2, [dart(20, 2), dart(20)]).players[1]!.darts).toBe(0);
  });

  describe('with finish playing', () => {
    const out = dart(20, 2);

    it('plays on for the other places and skips players who are done', () => {
      const config = { start: 40, finishPlaying: true };
      const first = run(config, 4, [total(0), out]);
      expect(first).toMatchObject({ winner: 1, ranking: [1], finished: false, current: 2 });
      expect(first.event).toEqual({ type: 'place', player: 1, darts: 1 });
      expect(first.players[1]!.remaining).toBe(0);
      expect(run(config, 4, [total(0), out, total(0), total(0), total(0)]).current).toBe(2);

      const last = run(config, 4, [total(0), out, total(0), out, total(0), out]);
      expect(last).toMatchObject({ winner: 1, ranking: [1, 3, 2, 0], finished: true });
    });

    it('ends right away when only one player is left', () => {
      expect(run({ start: 40, finishPlaying: true }, 2, [out])).toMatchObject({ ranking: [0, 1], finished: true });
      expect(run({ start: 40, finishPlaying: true }, 1, [out])).toMatchObject({ ranking: [0], finished: true });
    });

    it('ends with the winner when it is off', () => {
      expect(run({ start: 40 }, 3, [out])).toMatchObject({ winner: 0, ranking: [0], finished: true });
    });

    it('leaves players who are done out of further legs', () => {
      const config = { start: 40, legs: 2, finishPlaying: true };
      // Player 0 wins two legs, then player 1 wins the rest of the second leg.
      const state = run(config, 3, [out, total(0), total(0), out, out]);
      expect(state).toMatchObject({ ranking: [0], finished: false, legIndex: 2, starter: 2, current: 2 });
      expect(state.players.map(({ remaining, legs }) => [remaining, legs])).toEqual([[0, 2], [40, 1], [40, 0]]);

      // The fourth leg would be opened by player 0.
      const next = run(config, 3, [out, total(0), total(0), out, out, out]);
      expect(next).toMatchObject({ legIndex: 3, starter: 1, current: 1, finished: false });
      expect(run(config, 3, [out, total(0), total(0), out, out, out, out])).toMatchObject({
        ranking: [0, 1, 2],
        finished: true,
      });
    });
  });

  it('lets a visit total replace darts already entered', () => {
    const state = run({}, 2, [dart(20), total(100)]);
    expect(state.players[0]).toMatchObject({ remaining: 401, darts: 3 });
    expect(state.visit).toEqual([]);
  });

  it('counts finishing darts in the average', () => {
    const state = run({ start: 101 }, 1, [total(61), total(40, 1)]);
    expect(average(state.players[0]!)).toBeCloseTo(75.75);
  });

  it('keeps a history of all visits', () => {
    const state = run({ start: 101, legs: 2 }, 2, [
      dart(20, 3),
      dart(1),
      miss,
      total(81),
      dart(20, 2),
      dart(20),
      dart(20),
      total(20, 1),
      total(26),
    ]);
    expect(state.history.map(({ player, legIndex, points, remaining, bust }) => [player, legIndex, points, remaining, bust])).toEqual([
      [0, 0, 61, 40, false],
      [1, 0, 81, 20, false],
      [0, 0, 40, 0, false],
      [1, 1, 20, 81, false],
      [0, 1, 26, 75, false],
    ]);
  });

  it('checks entered totals', () => {
    expect(isPossibleTotal(180)).toBe(true);
    for (const points of [179, 163, 181, -1, 2.5]) expect(isPossibleTotal(points)).toBe(false);
    const check = (start: number, points: number) =>
      checkTotal(run({ start }, 1, []), { ...base, start }, points).type;
    expect(check(501, 100)).toBe('ok');
    expect(check(501, 179)).toBe('impossible');
    expect(check(100, 99)).toBe('bust');
    expect(check(159, 159)).toBe('bust');
    expect(checkTotal(run({ start: 100 }, 1, []), { ...base, start: 100 }, 100)).toEqual({ type: 'finish', minDarts: 2 });
  });
});

describe('checkout suggestions', () => {
  const route = (remaining: number, darts = 3) => findCheckout(remaining, darts, 'double')?.map(dartLabel).join(' ');

  it('knows common finishes', () => {
    expect(route(170)).toBe('T20 T20 BULL');
    expect(route(100)).toBe('T20 D20');
    expect(route(40)).toBe('D20');
    expect(route(60)).toBe('20 D20');
    expect(route(50, 1)).toBe('BULL');
  });

  it('has no double out for bogey numbers', () => {
    for (const bogey of [1, 159, 162, 163, 165, 166, 168, 169, 171, 180]) expect(route(bogey)).toBeUndefined();
  });

  it('always suggests valid routes', () => {
    for (const rule of ['straight', 'double', 'master'] as const) {
      for (let remaining = 1; remaining <= 180; remaining++) {
        const darts: Dart[] | null = findCheckout(remaining, 3, rule);
        if (!darts) continue;
        expect(darts.reduce((sum, each) => sum + dartScore(each), 0)).toBe(remaining);
        expect(canFinishWith(darts.at(-1)!, rule)).toBe(true);
      }
    }
  });
});
