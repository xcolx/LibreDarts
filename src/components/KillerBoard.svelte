<script lang="ts">
  import { t } from '../lib/i18n';
  import { killer, playerColor, type KillerConfig, type KillerState } from '../lib/modes/killer';
  import type { Player } from '../lib/players.svelte';
  import Scoreboard from './Scoreboard.svelte';

  let { game, config, players }: { game: KillerState; config: KillerConfig; players: Player[] } = $props();

  const HEART = 'M12 21C5 15.5 2 12 2 8.5A5 5 0 0 1 12 6.5A5 5 0 0 1 22 8.5C22 12 19 15.5 12 21Z';
  const SHIELD = 'M4 3h16v9c0 5-4 7-8 9c-4-2-8-4-8-9z';
  const SKULL =
    'M12 2a9 9 0 0 0-9 9c0 3 1.5 5.2 3.5 6.5V22h11v-4.5C19.5 16.2 21 14 21 11a9 9 0 0 0-9-9z' +
    'M6.5 11.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0zM13.1 11.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0z' +
    'M9.5 18.5h1.2V22H9.5zM13.3 18.5h1.2V22h-1.2z';
  /** More shields than this would not fit on a phone. */
  const MAX_SHIELDS = 5;

  const rows = $derived(killer.display(game, config).players);
</script>

{#snippet icon(path: string, className: string)}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true"><path d={path} fill-rule="evenodd" /></svg>
{/snippet}

<Scoreboard {players} current={game.current} {rows}>
  {#snippet row(index)}
    {const lives = $derived(game.lives[index]!)}
    {const out = $derived(game.out[index])}
    {const isKiller = $derived(!out && lives === config.lives)}
    <div class={{ row: true, eliminated: out }} style:--color={playerColor(index)}>
      <b class="number">{config.numbers[index]}</b>
      <strong>{players[index]!.name}</strong>
      {#if out}
        <span class="lives">{t.modes.killer.eliminated}</span>
      {:else}
        <span class="lives" role="img" aria-label={t.modes.killer.livesOf(lives, config.lives)}>
          {@render icon(HEART, 'heart')}
          {#if config.lives > MAX_SHIELDS}
            {@render icon(SHIELD, 'shield full')}<b>{lives}/{config.lives}</b>
          {:else}
            {#each { length: config.lives }, shield (shield)}
              {@render icon(SHIELD, shield < lives ? 'shield full' : 'shield')}
            {/each}
          {/if}
        </span>
        <span class={{ badge: true, on: isKiller }} aria-hidden={!isKiller}>
          {t.modes.killer.killer}{@render icon(SKULL, 'skull')}
        </span>
      {/if}
    </div>
  {/snippet}
</Scoreboard>

<style>
  .row {
    --icon: clamp(16px, 20cqh, 30px);
    flex: 1;
    min-width: 0;
    display: grid;
    grid-template: 'number name badge' auto 'number lives badge' auto / auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 2px 12px;
  }

  .number {
    grid-area: number;
    display: grid;
    place-items: center;
    width: clamp(42px, min(56cqh, 16cqw), 84px);
    aspect-ratio: 1;
    border-radius: var(--radius);
    background: var(--color);
    color: #17201e;
    font: 700 clamp(1.75rem, min(42cqh, 12cqw), 4rem) / 1 var(--font-display);
    font-variant-numeric: tabular-nums;
  }

  strong {
    grid-area: name;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: clamp(1.0625rem, 18cqh, 1.75rem);
    font-weight: 600;
    line-height: 1.25;
  }

  .lives {
    grid-area: lives;
    display: flex;
    align-items: center;
    gap: 3px;
    white-space: nowrap;
    font-size: 0.9375rem;
    line-height: 1.25;
  }

  .lives b {
    font: 700 calc(var(--icon) * 1.25) / 1 var(--font-display);
    font-variant-numeric: tabular-nums;
  }

  svg {
    display: block;
    flex: none;
    width: var(--icon);
    height: var(--icon);
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linejoin: round;
  }

  .heart {
    margin-right: 4px;
    fill: var(--color);
  }

  .full {
    fill: currentColor;
  }

  .badge {
    grid-area: badge;
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 8px;
    border: 1px dashed currentColor;
    border-radius: var(--radius);
    font: 700 clamp(1.0625rem, 16cqh, 1.625rem) / 1 var(--font-display);
    opacity: 0.4;
  }

  .on {
    border: 1px solid var(--accent);
    background: var(--accent);
    color: var(--on-accent);
    opacity: 1;
  }

  .skull {
    fill: currentColor;
    stroke: none;
  }

  /* The whole row is already dimmed, so its text needs the stronger colour. */
  .eliminated {
    color: var(--ink);
  }

  .eliminated .number {
    background: none;
    box-shadow: inset 0 0 0 2px currentColor;
    color: inherit;
    text-decoration: line-through;
  }

  /* Low but wide rows have room for one line only. */
  @container (min-width: 440px) and (max-height: 100px) {
    .row {
      grid-template: 'number name lives badge' auto / auto minmax(0, 1fr) auto auto;
      column-gap: 18px;
    }

    .eliminated .lives {
      grid-column-end: badge;
      justify-self: end;
    }
  }
</style>
