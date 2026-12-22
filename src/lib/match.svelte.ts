import { replay, type X01Config, type X01Input } from './games/x01';
import { isPlayerList, type Player } from './players.svelte';
import { isX01Config } from './settings.svelte';
import { isObject, load, save } from './storage';

/** The game in progress. Players are copied, so deleting one does not affect it. */
export interface Match {
  game: 'x01';
  config: X01Config;
  players: Player[];
  inputs: X01Input[];
}

function isMatch(value: unknown): value is Match {
  return (
    isObject(value) &&
    value.game === 'x01' &&
    isX01Config(value.config) &&
    isPlayerList(value.players) &&
    value.players.length > 0 &&
    Array.isArray(value.inputs) &&
    value.inputs.every((input) => isObject(input) && (input.type === 'total' || (input.type === 'dart' && isObject(input.dart))))
  );
}

const store = $state<{ match: Match | null }>({
  match: load<Match | null>('match', null, (value): value is Match | null => value === null || isMatch(value)),
});

export const match = {
  get current(): Match | null {
    return store.match;
  },

  get isUnfinished(): boolean {
    const { match } = store;
    return !!match && replay(match.config, match.players.length, match.inputs).winner === null;
  },

  start(config: X01Config, players: Player[]): void {
    store.match = { game: 'x01', config: { ...config }, players: players.map((player) => ({ ...player })), inputs: [] };
    save('match', store.match);
  },

  add(input: X01Input): void {
    store.match?.inputs.push(input);
    save('match', store.match);
  },

  discard(): void {
    store.match = null;
    save('match', null);
  },

  undo(): void {
    store.match?.inputs.pop();
    save('match', store.match);
  },
};
