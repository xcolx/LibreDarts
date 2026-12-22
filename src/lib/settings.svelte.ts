import type { X01Config } from './games/x01';
import { isObject, load, save } from './storage';

export type InputMode = 'keypad' | 'board' | 'number';

interface Settings {
  inputMode: InputMode;
  /** Ids of the players selected last time, in throwing order. */
  selected: string[];
  x01: X01Config;
}

const DEFAULTS: Settings = {
  inputMode: 'keypad',
  selected: [],
  x01: { start: 501, inRule: 'straight', outRule: 'double', legs: 1, sets: 1 },
};

export function isX01Config(value: unknown): value is X01Config {
  return (
    isObject(value) &&
    ['start', 'legs', 'sets'].every((key) => Number.isInteger(value[key]) && (value[key] as number) > 0) &&
    ['straight', 'double'].includes(value.inRule as string) &&
    ['straight', 'double', 'master'].includes(value.outRule as string)
  );
}

function isSettings(value: unknown): value is Settings {
  return (
    isObject(value) &&
    ['keypad', 'board', 'number'].includes(value.inputMode as string) &&
    Array.isArray(value.selected) &&
    isX01Config(value.x01)
  );
}

export const settings = $state(load('settings', DEFAULTS, isSettings));

export function saveSettings(): void {
  save('settings', settings);
}
