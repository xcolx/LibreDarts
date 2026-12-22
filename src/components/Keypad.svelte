<script lang="ts">
  import { BULL, MISS, OUTER_BULL, dartLabel, type Dart, type Multiplier } from '../lib/darts';
  import { t } from '../lib/i18n';
  import Icon from './Icon.svelte';

  let { onthrow, onundo, canUndo }: { onthrow: (dart: Dart) => void; onundo: () => void; canUndo: boolean } = $props();

  const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);
  const MULTIPLIERS: { value: Multiplier; label: string }[] = [
    { value: 1, label: t.input.single },
    { value: 2, label: t.input.double },
    { value: 3, label: t.input.treble },
  ];

  let multiplier = $state<Multiplier>(1);

  function hit(dart: Dart) {
    // Most darts are singles, so the keypad goes back to single after every dart.
    multiplier = 1;
    onthrow(dart);
  }
</script>

<div class="keypad" data-multiplier={multiplier}>
  {#each MULTIPLIERS as option (option.value)}
    <button class="mode" aria-pressed={multiplier === option.value} onclick={() => (multiplier = option.value)}>
      {option.label}
    </button>
  {/each}
  <button class="mode" onclick={() => hit(BULL)}>{t.input.bull}<small>50</small></button>
  <button class="mode" onclick={() => hit(OUTER_BULL)}>{t.input.outer}<small>25</small></button>

  {#each NUMBERS as number (number)}
    <button class="number" onclick={() => hit({ number, multiplier })}>{dartLabel({ number, multiplier })}</button>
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

  .number {
    font: 700 clamp(1.5rem, 5vmin, 2.5rem) / 1 var(--font-display);
  }

  [data-multiplier='2'] .number:not(.miss) {
    color: var(--double);
  }

  [data-multiplier='3'] .number:not(.miss) {
    color: var(--accent);
  }

  .wide {
    grid-column: span 5;
  }
</style>
