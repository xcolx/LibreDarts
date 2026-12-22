<script lang="ts">
  import { average, liveRemaining, type X01Config, type X01State } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import type { Player } from '../lib/players.svelte';

  let { config, players, state: game }: { config: X01Config; players: Player[]; state: X01State } = $props();

  let list: HTMLUListElement;
  let height = $state(0);

  // Keeps the current player in view, also after rotating the device.
  $effect(() => {
    const row = list.children[game.current] as HTMLElement | undefined;
    if (row) list.scrollTop = row.offsetTop - (height - row.offsetHeight) / 2;
  });
</script>

<ul bind:this={list} bind:clientHeight={height}>
  {#each players as player, index (player.id)}
    {const score = $derived(game.players[index]!)}
    {const active = $derived(index === game.current)}
    <li class={{ active }} aria-current={active || undefined}>
      <div class="who">
        <strong>{player.name}</strong>
        <div class="stats">
          <span>{t.x01.average} {average(score).toFixed(1)}</span>
          {#if score.lastVisit !== null}<span>{t.x01.last} {score.lastVisit}</span>{/if}
        </div>
      </div>
      {#if config.sets > 1}
        <div class="won"><b>{score.sets}</b><span>{t.x01.setsShort}</span></div>
      {/if}
      {#if config.legs > 1}
        <div class="won"><b>{score.legs}</b><span>{t.x01.legsShort}</span></div>
      {/if}
      <div class="remaining">{active ? liveRemaining(game) : score.remaining}</div>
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

  /* One line high, so the last visit disappears when there is no room for it. */
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0 12px;
    height: 1.25em;
    overflow: hidden;
    white-space: nowrap;
  }

  .stats,
  .won span {
    color: var(--muted);
    font-size: 0.9375rem;
    font-variant-numeric: tabular-nums;
  }

  .won {
    text-align: center;
    line-height: 1.1;
  }

  .won b {
    display: block;
    font: 700 1.5rem/1 var(--font-display);
  }

  .won span {
    font-size: 0.8125rem;
  }

  .remaining {
    min-width: 2ch;
    text-align: right;
    font: 700 clamp(2.25rem, min(78cqh, 24cqw), 11rem) / 1 var(--font-display);
    font-variant-numeric: tabular-nums;
  }
</style>
