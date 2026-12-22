import { ALL_DARTS, dartScore, type Dart } from '../darts';

export type OutRule = 'straight' | 'double' | 'master';

export function canFinishWith(dart: Dart, rule: OutRule): boolean {
  if (dart.number === 0) return false;
  if (rule === 'straight') return true;
  if (rule === 'double') return dart.multiplier === 2;
  return dart.multiplier >= 2;
}

/** Doubles in the order players like to leave them. */
const DOUBLE_ORDER = [20, 16, 18, 12, 10, 8, 14, 6, 4, 2, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1];

/** Lower is easier or more common. */
function setupCost(dart: Dart): number {
  if (dart.number === 25) return dart.multiplier === 2 ? 40 : 25;
  if (dart.multiplier === 1) return (20 - dart.number) * 0.1;
  if (dart.multiplier === 2) return 45;
  return 12 + (20 - dart.number);
}

function finishCost(dart: Dart): number {
  if (dart.number === 25) return dart.multiplier === 2 ? 30 : 6;
  if (dart.multiplier === 1) return (20 - dart.number) * 0.1;
  if (dart.multiplier === 3) return 14 + (20 - dart.number);
  return 2 + DOUBLE_ORDER.indexOf(dart.number);
}

const cache = new Map<string, Dart[] | null>();

/** Suggests how to finish with at most `darts` darts, or null if it is not possible. */
export function findCheckout(remaining: number, darts: number, rule: OutRule): Dart[] | null {
  const key = `${remaining}/${darts}/${rule}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  let result: Dart[] | null = null;
  for (let count = 1; count <= darts && !result; count++) {
    result = search(remaining, count, rule)?.route ?? null;
  }
  cache.set(key, result);
  return result;
}

function search(remaining: number, count: number, rule: OutRule): { route: Dart[]; cost: number } | null {
  if (remaining <= 0 || remaining > count * 60) return null;
  let best: { route: Dart[]; cost: number } | null = null;

  for (const dart of ALL_DARTS) {
    const rest = remaining - dartScore(dart);
    if (rest < 0) continue;

    if (count === 1) {
      if (rest !== 0 || !canFinishWith(dart, rule)) continue;
      const cost = finishCost(dart);
      if (!best || cost < best.cost) best = { route: [dart], cost };
    } else {
      const next = search(rest, count - 1, rule);
      if (!next) continue;
      const cost = setupCost(dart) + next.cost;
      if (!best || cost < best.cost) best = { route: [dart, ...next.route], cost };
    }
  }
  return best;
}
