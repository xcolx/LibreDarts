<script lang="ts">
  import { BULL, MISS, OUTER_BULL, dartLabel, type Dart, type Multiplier } from '../lib/darts';
  import { t } from '../lib/i18n';
  import type { Mark } from '../lib/modes/mode';
  import Icon from './Icon.svelte';

  interface Props {
    onthrow: (dart: Dart) => void;
    onundo: () => void;
    canUndo: boolean;
    marks: Mark[];
  }

  let { onthrow, onundo, canUndo, marks }: Props = $props();

  const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);
  const MULTIPLIERS: { value: Multiplier; label: string }[] = [
    { value: 1, label: t.input.single },
    { value: 2, label: t.input.double },
    { value: 3, label: t.input.treble },
  ];

  let multiplier = $state<Multiplier>(1);

  const markOf = (number: number, multiplier: Multiplier) =>
    marks.find((mark) => mark.number === number && (!mark.multipliers || mark.multipliers.includes(multiplier)));
  /** Hints which multiplier the marked numbers need. */
  const needed = $derived(
    new Set(marks.filter((mark) => mark.number !== 25).flatMap((mark) => mark.multipliers ?? [])),
  );

  function hit(dart: Dart) {
    // Most darts are singles, so the keypad goes back to single after every dart.
    multiplier = 1;
    onthrow(dart);
  }
</script>

<div class="keypad" data-multiplier={multiplier}>
  {#each MULTIPLIERS as option (option.value)}
    <button
      class={{ mode: true, marked: needed.has(option.value) }}
      aria-pressed={multiplier === option.value}
      onclick={() => (multiplier = option.value)}
    >
      {option.label}
    </button>
  {/each}
  <button class={{ mode: true, marked: markOf(25, 2) }} style:--mark={markOf(25, 2)?.color} onclick={() => hit(BULL)}>{t.input.bull}<small>50</small></button>
  <button class={{ mode: true, marked: markOf(25, 1) }} style:--mark={markOf(25, 1)?.color} onclick={() => hit(OUTER_BULL)}>{t.input.outer}<small>25</small></button>

  {#each NUMBERS as number (number)}
    {const mark = $derived(markOf(number, multiplier))}
    <button
      class={{ number: true, marked: mark }}
      style:--mark={mark?.color}
      onclick={() => hit({ number, multiplier })}>{dartLabel({ number, multiplier })}</button
    >
  {/each}

  <button class="wide" aria-label={t.common.undo} disabled={!canUndo} onclick={onundo}><Icon name="undo" size={28} /></button>
  <button class="wide miss number" onclick={() => hit(MISS)}>{t.input.miss}</button>
</div>

<style>
  .keypad {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    grid-auto-rows: minmax(0, 1fr);
    gap: 1px;
    height: 100%;
    background: var(--line);
  }

  button {
    grid-column: span 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 0;
    background: var(--bg);
  }

  @media (hover: hover) {
    button:hover:not(:disabled) {
      background: var(--surface);
    }
  }

  button:active:not(:disabled) {
    background: var(--line);
  }

  button:focus-visible {
    outline-offset: -3px;
  }

  button:disabled {
    color: var(--line);
    cursor: default;
  }

  .mode {
    background: var(--surface);
    font-size: clamp(0.875rem, 2.6vmin, 1.125rem);
    font-weight: 600;
    line-height: 1.15;
  }

  .mode small {
    font-size: 0.9em;
    font-weight: 400;
  }

  .mode[aria-pressed='true'] {
    box-shadow: inset 0 -4px var(--accent);
  }

  .marked {
    background: color-mix(in srgb, var(--mark, #ffc83d) 45%, var(--bg));
  }

  .number {
    font: 700 clamp(1.5rem, 5vmin, 2.5rem) / 1 var(--font-display);
  }

  [data-multiplier='2'] .number:not(.miss) {
    color: var(--double);
  }

  [data-multiplier='3'] .number:not(.miss) {
    color: var(--accent);
  }

  /* The coloured text would be hard to read on a coloured background. */
  .keypad .number.marked {
    color: var(--ink);
  }

  .wide {
    grid-column: span 5;
  }
</style>
