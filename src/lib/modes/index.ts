import { aroundTheClock } from './around-the-clock';
import { bobs27 } from './bobs-27';
import { checkoutTraining } from './checkout-training';
import { cricket } from './cricket';
import { doublesPractice } from './doubles-practice';
import { halveIt } from './halve-it';
import { killer } from './killer';
import type { Mode } from './mode';
import { highScore, scoreTraining } from './scoring';
import { shanghai } from './shanghai';

/** All modes besides x01, in the order of the home screen. The names and rules are in the language files. */
const registry = {
  bobs27,
  checkoutTraining,
  scoreTraining,
  doublesPractice,
  shanghai,
  aroundTheClock,
  killer,
  cricket,
  halveIt,
  highScore,
};

export type ModeId = keyof typeof registry;
export type GameId = 'x01' | ModeId;

// Each mode has its own config and state type, which only the mode itself needs to know.
export const modes = registry as Record<ModeId, Mode<any, any>>;
export const modeIds = Object.keys(registry) as ModeId[];

export function isModeId(value: unknown): value is ModeId {
  return typeof value === 'string' && Object.hasOwn(registry, value);
}
