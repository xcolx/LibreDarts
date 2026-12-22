<script lang="ts">
  import type { X01Config, X01Visit } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import type { Player } from '../lib/players.svelte';

  let { config, players, visits }: { config: X01Config; players: Player[]; visits: X01Visit[] } = $props();

  interface Leg {
    title: string;
    /** Visits of each player, in the order of the players. */
    columns: X01Visit[][];
    rounds: number;
  }

  /** The current leg comes first. */
  const legs = $derived.by(() => {
    const result = new Map<string, Leg>();
    for (const visit of visits) {
      const key = `${visit.setIndex}/${visit.legIndex}`;
      let leg = result.get(key);
      if (!leg) {
        leg = { title: legTitle(visit), columns: players.map(() => []), rounds: 0 };
        result.set(key, leg);
      }
      const column = leg.columns[visit.player]!;
      column.push(visit);
      leg.rounds = Math.max(leg.rounds, column.length);
    }
    return [...result.values()].reverse();
  });

  function legTitle({ setIndex, legIndex }: X01Visit): string {
    if (config.sets > 1) return t.x01.setAndLeg(setIndex + 1, legIndex + 1);
    return config.legs > 1 ? t.x01.leg(legIndex + 1) : '';
  }
</script>

{#each legs as leg (leg)}
  <table style:min-width="{56 + players.length * 72}px">
    {#if leg.title}<caption>{leg.title}</caption>{/if}
    <thead>
      <tr>
        <th scope="col">{t.x01.round}</th>
        {#each players as player (player.id)}<th scope="col">{player.name}</th>{/each}
      </tr>
    </thead>
    <tbody>
      {#each { length: leg.rounds }, round}
        <tr>
          <th scope="row">{round + 1}</th>
          {#each leg.columns as column, index (index)}
            <td class={{ bust: column[round]?.bust }}>
              {column[round]?.bust ? t.x01.bustShort : (column[round]?.points ?? '')}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">{t.x01.rest}</th>
        {#each leg.columns as column, index (index)}<td>{column.at(-1)?.remaining ?? config.start}</td>{/each}
      </tr>
    </tfoot>
  </table>
{:else}
  <p>{t.x01.historyEmpty}</p>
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

  .bust {
    color: var(--accent);
    font: 600 1rem/1.5 var(--font-body);
  }

  /* The rest stays visible at the bottom during a long leg. */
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
