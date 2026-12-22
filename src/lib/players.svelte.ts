import { isObject, load, save } from './storage';

export interface Player {
  id: string;
  name: string;
}

export const MAX_NAME_LENGTH = 20;

export function isPlayerList(value: unknown): value is Player[] {
  return Array.isArray(value) && value.every((p) => isObject(p) && typeof p.id === 'string' && typeof p.name === 'string');
}

const store = $state({ list: load('players', [], isPlayerList) });

export const players = {
  get list(): readonly Player[] {
    return store.list;
  },

  /** Adds a player, or tells why it is not possible. */
  add(input: string): Player | 'empty' | 'duplicate' {
    const name = input.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
    if (!name) return 'empty';
    if (store.list.some((player) => player.name.toLowerCase() === name.toLowerCase())) return 'duplicate';
    // crypto.randomUUID is not available without HTTPS, which matters for self-hosting at home.
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const player = { id, name };
    store.list.push(player);
    save('players', store.list);
    return player;
  },

  remove(id: string): void {
    store.list = store.list.filter((player) => player.id !== id);
    save('players', store.list);
  },
};
