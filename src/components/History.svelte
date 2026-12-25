<script lang="ts" module>
  /** One table of the history: a column per player, a row per round. */
  export interface Sheet {
    title?: string;
    columns: (string | number)[][];
    /** Last row, such as what is left. */
    footer?: { label: string; values: (string | number)[] };
  }
</script>

<script lang="ts">
  import { t } from '../lib/i18n';
  import type { Player } from '../lib/players.svelte';

  let { players, sheets }: { players: Player[]; sheets: Sheet[] } = $props();
</script>

{#each sheets as sheet, index (index)}
  <table style:min-width="{56 + players.length * 72}px">
    {#if sheet.title}<caption>{sheet.title}</caption>{/if}
    <thead>
      <tr>
        <th scope="col">{t.play.historyRound}</th>
        {#each players as player (player.id)}<th scope="col">{player.name}</th>{/each}
      </tr>
    </thead>
    <tbody>
      {#each { length: Math.max(...sheet.columns.map((column) => column.length)) }, round}
        <tr>
          <th scope="row">{round + 1}</th>
          {#each sheet.columns as column, player (player)}
            <td class={{ text: typeof column[round] === 'string' }}>{column[round] ?? ''}</td>
          {/each}
        </tr>
      {/each}
    </tbody>
    {#if sheet.footer}
      <tfoot>
        <tr>
          <th scope="row">{sheet.footer.label}</th>
          {#each sheet.footer.values as value, player (player)}<td>{value}</td>{/each}
        </tr>
      </tfoot>
    {/if}
  </table>
{:else}
  <p>{t.play.historyEmpty}</p>
{/each}

<style>
  /* Separate borders, so they stay in place on the sticky cells. */
  table {
    width: 100%;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
    font-variant-numeric: tabular-nums;
  }

  table + table {
    margin-top: 28px;
  }

  caption {
    padding-bottom: 4px;
    text-align: left;
    font-weight: 600;
  }

  th,
  td {
    padding: 7px 0 7px 12px;
    border-bottom: 1px solid var(--line);
    background: var(--surface);
    text-align: right;
  }

  th {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }

  /* The round stays visible when many players need sideways scrolling. */
  tr > :first-child {
    position: sticky;
    left: 0;
    width: 56px;
    padding-left: 0;
    text-align: left;
    color: var(--muted);
    font-weight: 400;
  }

  td {
    font: 700 1.375rem/1.1 var(--font-display);
  }

  .text {
    font: 600 0.9375rem/1.3 var(--font-body);
  }

  /* The last row stays visible at the bottom during a long game. */
  tfoot tr > * {
    position: sticky;
    bottom: 0;
    border-top: 2px solid var(--ink);
    border-bottom: 0;
  }

  tfoot tr > :first-child {
    z-index: 1;
    color: var(--ink);
    font-weight: 600;
  }

  tfoot td {
    font-size: 1.75rem;
  }

  p {
    color: var(--muted);
  }
</style>
