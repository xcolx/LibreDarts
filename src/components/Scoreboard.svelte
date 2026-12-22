<script lang="ts" module>
  export interface ScoreRow {
    score: string | number;
    /** Short facts below the name. The last ones are hidden when there is no room. */
    stats?: string[];
    /** Small counters before the score, such as won legs. */
    counts?: { label: string; value: number }[];
    out?: boolean;
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Player } from '../lib/players.svelte';

  interface Props {
    players: Player[];
    current: number;
    rows: ScoreRow[];
    /** Replaces the content of a row. Gets the index of the player. */
    row?: Snippet<[number]>;
  }

  let { players, current, rows, row }: Props = $props();

  let list: HTMLUListElement;
  let height = $state(0);

  // Keeps the current player in view, also after rotating the device.
  $effect(() => {
    const item = list.children[current] as HTMLElement | undefined;
    if (item) list.scrollTop = item.offsetTop - (height - item.offsetHeight) / 2;
  });
</script>

<ul bind:this={list} bind:clientHeight={height}>
  {#each players as player, index (player.id)}
    {const { score, stats = [], counts = [], out } = $derived(rows[index]!)}
    {const active = $derived(index === current)}
    <li class={{ active, out }} aria-current={active || undefined}>
      {#if row}
        {@render row(index)}
      {:else}
        <div class="who">
          <strong>{player.name}</strong>
          <div class="stats">
            {#each stats as stat, position (position)}<span>{stat}</span>{/each}
          </div>
        </div>
        {#each counts as count (count.label)}
          <div class="count"><b>{count.value}</b><span>{count.label}</span></div>
        {/each}
        <div class="score">{score}</div>
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    position: relative;
    display: grid;
    grid-auto-rows: minmax(60px, 1fr);
    height: 100%;
    overflow-y: auto;
  }

  li {
    container-type: size;
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 0 18px 0 14px;
    border-left: 6px solid transparent;
    border-bottom: 1px solid var(--line);
    color: var(--muted);
  }

  li:last-child {
    border-bottom: 0;
  }

  .active {
    border-left-color: var(--accent);
    background: var(--surface);
    color: var(--ink);
  }

  .out {
    opacity: 0.5;
  }

  .who {
    flex: 1;
    min-width: 0;
    line-height: 1.25;
  }

  .who strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: clamp(1.0625rem, 18cqh, 1.75rem);
    font-weight: 600;
  }

  /* One line high, so the last facts disappear when there is no room for them. */
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0 12px;
    height: 1.25em;
    overflow: hidden;
    white-space: nowrap;
  }

  .stats,
  .count span {
    color: var(--muted);
    font-size: 0.9375rem;
    font-variant-numeric: tabular-nums;
  }

  .count {
    text-align: center;
    line-height: 1.1;
  }

  .count b {
    display: block;
    font: 700 1.5rem/1 var(--font-display);
  }

  .count span {
    font-size: 0.8125rem;
  }

  .score {
    min-width: 2ch;
    text-align: right;
    font: 700 clamp(2.25rem, min(78cqh, 24cqw), 11rem) / 1 var(--font-display);
    font-variant-numeric: tabular-nums;
  }
</style>
