import { dartScore } from '../darts';
import { t } from '../i18n';
import { createBase, endVisit, finish, type Config, type Mode, type ModeState } from './mode';

interface SuddenDeathConfig extends Config {
  /** Whether nobody is out after a tie for the lowest score, or a throw at the bull decides. */
  tie: 'safe' | 'bull';
}

interface SuddenDeathState extends ModeState {
  /** Points of each completed visit per player. */
  scores: number[][];
  /** Players who are out, in the order they went out. */
  out: number[];
  /** Players who have to throw at the bull because they tied for the lowest score. */
  tied: number[];
}

const text = t.modes.suddenDeath;

const visitPoints = (state: ModeState) => state.visit.reduce((sum, dart) => sum + dartScore(dart), 0);

function eliminate(state: SuddenDeathState, player: number): void {
  state.out.push(player);
  state.tied = [];
  const left = playing(state);
  if (left.length === 1) finish(state, left);
  // A new round starts with the first player still in the game.
  else state.current = left[0]!;
}

const playing = (state: SuddenDeathState) =>
  state.scores.flatMap((_, player) => (state.out.includes(player) ? [] : [player]));

export const suddenDeath: Mode<SuddenDeathConfig, SuddenDeathState> = {
  group: 'party',
  // With two players it would be over after one round.
  minPlayers: 3,
  acceptsTotal: true,
  defaults: { tie: 'safe' },
  options: [
    {
      type: 'choice',
      key: 'tie',
      label: text.tie,
      options: [
        { value: 'safe', label: text.safe },
        { value: 'bull', label: text.bull },
      ],
    },
  ],

  create: (_, playerCount) => ({
    ...createBase(playerCount),
    scores: Array.from({ length: playerCount }, () => []),
    out: [],
    tied: [],
  }),

  apply(state, config, input) {
    if (state.tied.length) {
      if (input.type === 'player' && state.tied.includes(input.player)) eliminate(state, input.player);
      return;
    }
    if (input.type === 'player') return;
    if (input.type === 'dart') {
      state.visit.push(input.dart);
      if (state.visit.length < 3) return;
    }
    // A total stands for the whole visit and replaces darts already entered.
    const points = input.type === 'total' ? input.points : visitPoints(state);
    const { round } = state;
    state.scores[state.current]!.push(points);
    endVisit(state, points, (player) => !state.out.includes(player));
    if (state.round === round) return;

    const players = playing(state);
    const score = (player: number) => state.scores[player]!.at(-1)!;
    const lowest = Math.min(...players.map(score));
    const last = players.filter((player) => score(player) === lowest);
    if (last.length === 1) eliminate(state, last[0]!);
    else if (config.tie === 'bull') state.tied = last;
  },

  display: (state) => ({
    status: t.play.round(state.round + 1),
    value: visitPoints(state),
    question: state.tied.length ? { title: text.tieTitle, text: text.tieText, players: state.tied } : undefined,
    roundScores: true,
    players: state.scores.map((scores, player) => {
      if (state.out.includes(player)) return { score: '–', stats: [text.outInRound(scores.length)], out: true };
      const last = scores.at(-1);
      const hasThrown = scores.length > state.round;
      return {
        score: hasThrown ? last! : player === state.current ? visitPoints(state) : '–',
        stats: hasThrown || last === undefined ? [] : [`${t.x01.last} ${last}`],
      };
    }),
  }),

  results: (state) => [
    {
      label: t.x01.rank,
      values: state.scores.map((_, player) =>
        state.out.includes(player) ? state.scores.length - state.out.indexOf(player) : 1,
      ),
    },
    { label: t.stats.rounds, values: state.scores.map((scores) => scores.length) },
    {
      label: t.x01.statAverage,
      values: state.scores.map((scores) =>
        (scores.reduce((sum, points) => sum + points, 0) / Math.max(scores.length, 1)).toFixed(1),
      ),
    },
    { label: t.x01.statBestVisit, values: state.scores.map((scores) => Math.max(0, ...scores)) },
  ],
};
