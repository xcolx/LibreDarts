<script lang="ts">
  import { t } from '../lib/i18n';
  import type { ResultRow } from '../lib/modes/mode';
  import type { Player } from '../lib/players.svelte';
  import { href } from '../lib/router.svelte';
  import type { Sheet } from './History.svelte';
  import HistoryButton from './HistoryButton.svelte';
  import Icon from './Icon.svelte';

  interface Props {
    players: Player[];
    /** One player, several for a draw, or none for practice modes. */
    winners: number[];
    rows: ResultRow[];
    sheets: Sheet[];
    onagain: () => void;
    /** Offers to play on for the remaining places. */
    onfinishplaying?: () => void;
    onundo: () => void;
  }

  let { players, winners, rows, sheets, onagain, onfinishplaying, onundo }: Props = $props();

  const names = $derived(winners.map((index) => players[index]!.name));
  const title = $derived(
    players.length === 1 || !names.length
      ? t.play.finished
      : names.length === 1
        ? t.play.won(names[0]!)
        : t.play.draw(names.join(', ')),
  );
</script>

<main>
  <h1>{title}</h1>

  <div class="table">
    <table>
      <caption class="sr-only">{t.play.stats}</caption>
      {#if players.length > 1}
        <thead>
          <tr>
            <td></td>
            {#each players as player, index (player.id)}
              <th scope="col" class={{ winner: winners.includes(index) }}>{player.name}</th>
            {/each}
          </tr>
        </thead>
      {/if}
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
    <button class="button primary" onclick={onagain}>{t.play.playAgain}</button>
    {#if onfinishplaying}
      <button class="button" onclick={onfinishplaying}>{t.x01.finishPlaying}</button>
    {/if}
    <HistoryButton class="button" {players} {sheets}>{t.play.history}</HistoryButton>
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
    max-width: min(9rem, 22vw);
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
    white-space: nowrap;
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
