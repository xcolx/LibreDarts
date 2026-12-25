<script lang="ts">
  import { t } from '../lib/i18n';
  import { targetsOf, type CricketConfig, type CricketState } from '../lib/modes/cricket';
  import type { Player } from '../lib/players.svelte';

  let { game, config, players }: { game: CricketState; config: CricketConfig; players: Player[] } = $props();

  const targets = $derived(targetsOf(config));

  let board: HTMLDivElement;
  let width = $state(0);
  let height = $state(0);

  /** The classic layout with a column per player needs room for all targets and names. */
  const upright = $derived(height >= 340 && width >= 60 + players.length * 84);

  // Moves the current player right below the header when there is a row per player.
  $effect(() => {
    const rows = board.querySelectorAll<HTMLElement>('tbody tr');
    board.scrollTop = upright ? 0 : rows[game.current]!.offsetTop - rows[0]!.offsetTop;
  });

  const name = (target: number) => (targets[target] === 25 ? t.input.bull : targets[target]);
  const isDone = (target: number) => game.marks.every((marks) => marks[target]! >= config.hits);
</script>

{#snippet who(player: number)}
  <span>{players[player]!.name}</span>
  <b>{game.points[player]}</b>
{/snippet}

{#snippet sign(player: number, target: number)}
  {const marks = $derived(game.marks[player]![target]!)}
  {const closed = $derived(marks >= config.hits)}
  <td class={{ active: player === game.current, done: isDone(target) }}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {#if closed || marks >= 1}<path d="M18 6 6 18" />{/if}
      {#if closed || marks >= 2}<path d="m6 6 12 12" />{/if}
      {#if closed}<circle cx="12" cy="12" r="10.5" />{/if}
    </svg>
    <span class="sr-only">{t.modes.cricket.marks(marks, config.hits)}</span>
  </td>
{/snippet}

<div class="board" bind:this={board} bind:clientWidth={width} bind:clientHeight={height}>
  <table class={{ upright }}>
    <thead>
      <tr>
        <td></td>
        {#if upright}
          {#each players as player, index (player.id)}
            <th class={{ who: true, active: index === game.current }} scope="col">{@render who(index)}</th>
          {/each}
        {:else}
          {#each targets as target, index (target)}
            <th class={{ done: isDone(index) }} scope="col">{name(index)}</th>
          {/each}
        {/if}
      </tr>
    </thead>
    <tbody>
      {#if upright}
        {#each targets as target, index (target)}
          <tr>
            <th class={{ done: isDone(index) }} scope="row">{name(index)}</th>
            {#each players as player, column (player.id)}{@render sign(column, index)}{/each}
          </tr>
        {/each}
      {:else}
        {#each players as player, index (player.id)}
          <tr aria-current={index === game.current || undefined}>
            <th class={{ who: true, active: index === game.current }} scope="row">{@render who(index)}</th>
            {#each targets as target, column (target)}{@render sign(index, column)}{/each}
          </tr>
        {/each}
      {/if}
    </tbody>
  </table>
</div>

<style>
  .board {
    container-type: size;
    height: 100%;
    overflow-y: auto;
  }

  /* Separate borders, so they stay in place on the sticky header. */
  table {
    width: 100%;
    height: 100%;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
  }

  th,
  td {
    padding: 0;
    border-bottom: 1px solid var(--line);
    text-align: center;
  }

  tbody tr:last-child > * {
    border-bottom: 0;
  }

  th {
    font: 700 1.25rem/1 var(--font-display);
  }

  thead tr > * {
    position: sticky;
    top: 0;
    z-index: 1;
    height: 26px;
    background: var(--bg);
  }

  tbody tr {
    height: 50px;
  }

  tr > :first-child {
    width: 29%;
  }

  table:not(.upright) tr > :last-child {
    width: 13%;
    padding-right: 8px;
  }

  .who {
    padding: 4px 6px 4px 8px;
    border-left: 6px solid transparent;
    color: var(--muted);
    text-align: left;
  }

  .who span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: 600 0.9375rem/1.2 var(--font-body);
  }

  .who b {
    font-size: 1.75rem;
    line-height: 0.95;
    font-variant-numeric: tabular-nums;
  }

  .active {
    background: var(--surface);
    color: var(--ink);
  }

  .who.active {
    border-left-color: var(--accent);
  }

  svg {
    display: block;
    width: min(100% - 6px, 34px);
    margin: auto;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }

  /* Closed by everyone, so nothing is left to gain here. */
  .done {
    color: var(--muted);
  }

  .done svg {
    opacity: 0.45;
  }

  .upright tbody tr {
    height: auto;
  }

  .upright tr > :first-child {
    width: 60px;
  }

  .upright th {
    font-size: 1.5rem;
  }

  .upright svg {
    width: min(100% - 6px, 8.2cqh, 46px);
  }

  .upright .who {
    height: 76px;
    padding: 8px 6px;
    border-top: 6px solid transparent;
    border-left: 0;
    text-align: center;
  }

  .upright .who.active {
    border-top-color: var(--accent);
    background: var(--surface);
  }

  .upright .who b {
    font-size: 2.5rem;
  }
</style>
