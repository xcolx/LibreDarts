<script lang="ts">
  import { dartLabel } from '../lib/darts';
  import { visitPoints, type X01State } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import type { Player } from '../lib/players.svelte';

  interface Props {
    players: Player[];
    state: X01State;
    /** Digits typed on the number pad, shown instead of the points of the darts. */
    typed: string;
    /** Why the last entered number was not accepted. */
    error: string;
  }

  let { players, state, typed, error }: Props = $props();

  const isIn = $derived(
    state.players[state.current]!.isIn || state.visit.some((dart) => dart.multiplier === 2 && dart.number > 0),
  );
  const bust = $derived(state.event?.type === 'bust' ? t.x01.bust(players[state.event.player]!.name) : '');
  const note = $derived(
    error || bust || (isIn ? t.x01.toThrow(players[state.current]!.name) : t.x01.needsDouble),
  );
</script>

<div class="bar">
  <p class={{ note: true, alert: error || bust }} aria-live="polite">{note}</p>
  <ol>
    {#each [0, 1, 2] as index (index)}
      {const dart = $derived(state.visit[index])}
      <li>{dart ? dartLabel(dart) : ''}</li>
    {/each}
  </ol>
  <output class={{ typing: typed }} aria-label={t.x01.visit}>{typed || visitPoints(state)}</output>
</div>

<style>
  .bar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 6px 16px;
    padding: 10px 16px 12px;
  }

  .note {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--muted);
    font-size: 0.9375rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .alert {
    color: var(--accent);
  }

  ol {
    grid-column: 1;
    display: flex;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    flex: 1;
    display: grid;
    place-items: center;
    max-width: 128px;
    height: clamp(50px, 17cqw, 92px);
    border: 1px solid var(--muted);
    border-radius: 8px;
    background: var(--bg);
    font: 700 clamp(1.375rem, 7.5cqw, 3rem) / 1 var(--font-display);
  }

  li:empty {
    border-color: var(--line);
    background: none;
  }

  output {
    grid-column: 2;
    grid-row: 1 / span 2;
    min-width: 3ch;
    text-align: right;
    font: 700 clamp(4.25rem, 24cqw, 8.5rem) / 0.9 var(--font-display);
    font-variant-numeric: tabular-nums;
  }

  .typing {
    color: var(--accent);
  }
</style>
