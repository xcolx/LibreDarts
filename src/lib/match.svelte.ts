import { replay, type Input, type X01Config } from './games/x01';
import { t } from './i18n';
import { isModeId, modes, type ModeId } from './modes';
import { isConfigOf, replayMode, type Config } from './modes/mode';
import { isPlayerList, type Player } from './players.svelte';
import { isX01Config } from './settings.svelte';
import { isObject, load, save } from './storage';

interface MatchData {
  /** Players are copied, so deleting one does not affect the game. */
  players: Player[];
  inputs: Input[];
}

export interface X01Match extends MatchData {
  game: 'x01';
  config: X01Config;
}

export interface ModeMatch extends MatchData {
  game: ModeId;
  config: Config;
}

export type Match = X01Match | ModeMatch;

function isInput(value: unknown): value is Input {
  if (!isObject(value)) return false;
  return (
    value.type === 'total' ||
    (value.type === 'dart' && isObject(value.dart)) ||
    (value.type === 'player' && typeof value.player === 'number')
  );
}

function isMatch(value: unknown): value is Match {
  return (
    isObject(value) &&
    (value.game === 'x01'
      ? isX01Config(value.config)
      : isModeId(value.game) && isConfigOf(modes[value.game].defaults, value.config)) &&
    isPlayerList(value.players) &&
    value.players.length > 0 &&
    Array.isArray(value.inputs) &&
    value.inputs.every(isInput)
  );
}

function isFinished(match: Match): boolean {
  const { players, inputs } = match;
  if (match.game === 'x01') return replay(match.config, players.length, inputs).finished;
  return replayMode(modes[match.game], match.config, players.length, inputs).finished;
}

function loadMatch(): Match | null {
  const match = load<Match | null>('match', null, (value): value is Match | null => value === null || isMatch(value));
  if (!match || match.game === 'x01') return match;
  // Games saved before a setting was added go on with its default.
  return { ...match, config: { ...modes[match.game].defaults, ...match.config } };
}

const store = $state<{ match: Match | null }>({ match: loadMatch() });

function start(match: Match): void {
  store.match = match;
  save('match', match);
}

export const match = {
  get current(): Match | null {
    return store.match;
  },

  get isUnfinished(): boolean {
    return !!store.match && !isFinished(store.match);
  },

  startX01(config: X01Config, players: readonly Player[]): void {
    start({ game: 'x01', config: { ...config }, players: players.map((player) => ({ ...player })), inputs: [] });
  },

  /** Practice modes are started without players. */
  startMode(game: ModeId, config: Config, players: readonly Player[]): void {
    const chosen = players.length ? players.map((player) => ({ ...player })) : [{ id: 'you', name: t.common.you }];
    const copy = $state.snapshot(config) as Config;
    start({ game, config: modes[game].prepare?.(copy, chosen.length) ?? copy, players: chosen, inputs: [] });
  },

  add(input: Input): void {
    store.match?.inputs.push(input);
    save('match', store.match);
  },

  /** Lets the others play on after an x01 match was won without this option. */
  finishPlaying(): void {
    if (store.match?.game !== 'x01') return;
    store.match.config.finishPlaying = true;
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
