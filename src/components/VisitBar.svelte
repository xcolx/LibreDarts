<script lang="ts">
  import { dartLabel, type Dart } from '../lib/darts';

  interface Props {
    darts: Dart[];
    /** Large value on the right, usually the points of this visit. */
    score: string | number;
    /** Line above the darts. */
    note: string;
    /** Highlights the note, for example after a bust. */
    alert?: boolean;
    /** Small text above the large value. */
    scoreLabel?: string;
    /** Highlights the score while it is being typed. */
    typing?: boolean;
  }

  let { darts, score, note, alert = false, scoreLabel, typing = false }: Props = $props();
</script>

<div class="bar">
  <p aria-live="polite">
    <span class={{ alert }}>{note}</span>
  </p>
  <ol>
    {#each [0, 1, 2] as index (index)}
      {const dart = $derived(darts[index])}
      <li>{dart ? dartLabel(dart) : ''}</li>
    {/each}
  </ol>
  <div class="value">
    {#if scoreLabel}<span>{scoreLabel}</span>{/if}
    <output class={{ typing, long: String(score).length > 3 }}>{score}</output>
  </div>
</div>

<style>
  .bar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 6px 16px;
    padding: 10px 16px 12px;
  }

  p {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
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

  .value {
    grid-column: 2;
    grid-row: 1 / span 2;
    display: grid;
    min-width: clamp(6.5rem, 34cqw, 12rem);
    text-align: right;
  }

  output {
    font: 700 clamp(4.25rem, 24cqw, 8.5rem) / 0.9 var(--font-display);
    font-variant-numeric: tabular-nums;
  }

  .long {
    font-size: clamp(2.5rem, 14cqw, 5rem);
  }

  .typing {
    color: var(--accent);
  }
</style>
