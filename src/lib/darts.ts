/** 0 is a miss, 25 is the bull (multiplier 1 = outer, 2 = bullseye). */
export interface Dart {
  number: number;
  multiplier: 1 | 2 | 3;
}

export type Multiplier = Dart['multiplier'];

export const MISS: Dart = { number: 0, multiplier: 1 };
export const OUTER_BULL: Dart = { number: 25, multiplier: 1 };
export const BULL: Dart = { number: 25, multiplier: 2 };

/** Segment order on a dartboard, clockwise from the top. */
export const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export function dartScore(dart: Dart): number {
  return dart.number * dart.multiplier;
}

/** Short label such as "T20", "D8", "5", "25", "BULL" or "0". */
export function dartLabel(dart: Dart): string {
  if (dart.number === 25) return dart.multiplier === 2 ? 'BULL' : '25';
  return ['', 'D', 'T'][dart.multiplier - 1] + String(dart.number);
}

/** Every distinct scoring dart, best scoring first. */
export const ALL_DARTS: Dart[] = [
  ...Array.from({ length: 20 }, (_, i) => 20 - i).flatMap((number) =>
    ([3, 2, 1] as const).map((multiplier) => ({ number, multiplier })),
  ),
  BULL,
  OUTER_BULL,
].sort((a, b) => dartScore(b) - dartScore(a));
