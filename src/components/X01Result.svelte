<script lang="ts">
  import { average, type X01Config, type X01State } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import type { Player } from '../lib/players.svelte';
  import { href } from '../lib/router.svelte';
  import Icon from './Icon.svelte';

  interface Props {
    config: X01Config;
    players: Player[];
    state: X01State;
    onagain: () => void;
    onundo: () => void;
    onhistory: () => void;
  }

  let { config, players, state, onagain, onundo, onhistory }: Props = $props();

  const rows = $derived([
    ...(config.sets > 1 ? [{ label: t.x01.setsShort, values: state.players.map((p) => p.sets) }] : []),
    ...(config.sets === 1 && config.legs > 1 ? [{ label: t.x01.legsShort, values: state.players.map((p) => p.legs) }] : []),
    { label: t.x01.statAverage, values: state.players.map((p) => average(p).toFixed(1)) },
    { label: t.x01.statBestVisit, values: state.players.map((p) => p.bestVisit) },
    { label: t.x01.statBestFinish, values: state.players.map((p) => p.bestFinish || '–') },
    { label: t.x01.stat180, values: state.players.map((p) => p.count180) },
    { label: t.x01.statDarts, values: state.players.map((p) => p.darts) },
  ]);
</script>

<main>
  <h1>{t.x01.wonMatch(players[state.winner!]!.name)}</h1>

  <div class="table">
    <table>
      <caption class="sr-only">{t.x01.stats}</caption>
      <thead>
        <tr>
          <td></td>
          {#each players as player, index (player.id)}
            <th scope="col" class={{ winner: index === state.winner }}>{player.name}</th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as row (row.label)}
          <tr>
            <th scope="row">{row.label}</th>
            {#each row.values as value, index (index)}<td>{value}</td>{/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="actions">
    <button class="button primary" onclick={onagain}>{t.x01.playAgain}</button>
    <button class="button" onclick={onhistory}>{t.x01.history}</button>
    <a class="button" href={href('home')}>{t.nav.home}</a>
    <button class="button undo" onclick={onundo}><Icon name="undo" size={20} /> {t.common.undo}</button>
  </div>
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
    min-height: 100dvh;
    max-width: 720px;
    margin: 0 auto;
    padding: 32px 20px;
  }

  h1 {
    font-size: clamp(3rem, 12vw, 5rem);
    line-height: 0.95;
    overflow-wrap: anywhere;
  }

  .table {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }

  th,
  td {
    padding: 12px 8px;
    border-bottom: 1px solid var(--line);
    text-align: right;
  }

  thead th {
    max-width: 9rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }

  .winner {
    color: var(--accent);
  }

  tbody th {
    padding-left: 0;
    text-align: left;
    font-weight: 400;
    color: var(--muted);
  }

  tbody td {
    font-weight: 600;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .undo {
    gap: 8px;
  }
</style>
