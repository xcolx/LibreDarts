<script lang="ts">
  import { BOARD_ORDER, BULL, MISS, OUTER_BULL, dartLabel, type Dart, type Multiplier } from '../lib/darts';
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

  const markOf = (dart: Dart) =>
    marks.find(
      (mark) => mark.number === dart.number && (!mark.multipliers || mark.multipliers.includes(dart.multiplier)),
    );

  // Radii out of 100. The double and treble rings are wider than on a real board, so they are easier to tap.
  const R = { bull: 6, outer: 13, trebleIn: 46, trebleOut: 56, doubleIn: 76, doubleOut: 86, numbers: 93 };

  const point = (radius: number, degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return `${(radius * Math.cos(angle)).toFixed(3)} ${(radius * Math.sin(angle)).toFixed(3)}`;
  };

  function segment(index: number, inner: number, outer: number): string {
    const from = index * 18 - 9;
    const to = from + 18;
    return (
      `M${point(outer, from)}A${outer} ${outer} 0 0 1 ${point(outer, to)}` +
      `L${point(inner, to)}A${inner} ${inner} 0 0 0 ${point(inner, from)}Z`
    );
  }

  const RINGS: { inner: number; outer: number; multiplier: Multiplier }[] = [
    { inner: R.outer, outer: R.trebleIn, multiplier: 1 },
    { inner: R.trebleIn, outer: R.trebleOut, multiplier: 3 },
    { inner: R.trebleOut, outer: R.doubleIn, multiplier: 1 },
    { inner: R.doubleIn, outer: R.doubleOut, multiplier: 2 },
  ];

  const segments = BOARD_ORDER.flatMap((number, index) =>
    RINGS.map(({ inner, outer, multiplier }) => ({
      dart: { number, multiplier },
      path: segment(index, inner, outer),
      color: `${multiplier === 1 ? 'bed' : 'ring'}-${index % 2 ? 'odd' : 'even'}`,
    })),
  );

  const numbers = BOARD_ORDER.map((number, index) => {
    const [x, y] = point(R.numbers, index * 18).split(' ');
    return { number, x, y };
  });
</script>

{#snippet area(dart: Dart, label: string, color: string, path: string)}
  {const mark = $derived(markOf(dart))}
  <!-- The keypad offers the same input with full keyboard support. -->
  <path
    class={[color, { dimmed: marks.length && !mark && dart.number }]}
    style:fill={mark?.color}
    d={path}
    role="button"
    tabindex="-1"
    aria-label={label}
    onclick={() => onthrow(dart)}
    onkeydown={(event) => event.key === 'Enter' && onthrow(dart)}
  />
{/snippet}

{#snippet circle(dart: Dart, label: string, color: string, r: number)}
  {@render area(dart, label, color, `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`)}
{/snippet}

<div class="board">
  <svg viewBox="-100 -100 200 200" role="group" aria-label={t.input.board}>
    {@render circle(MISS, t.input.miss, 'surround', 100)}
    {#each segments as { dart, path, color } (path)}
      {@render area(dart, dartLabel(dart), color, path)}
    {/each}
    {@render circle(OUTER_BULL, t.input.outer, 'ring-odd', R.outer)}
    {@render circle(BULL, t.input.bull, 'ring-even', R.bull)}
    {#each numbers as { number, x, y } (number)}
      <text {x} {y}>{number}</text>
    {/each}
  </svg>

  <button class="undo" aria-label={t.common.undo} disabled={!canUndo} onclick={onundo}><Icon name="undo" size={28} /></button>
  <button class="miss" onclick={() => onthrow(MISS)}>{t.input.miss}</button>
</div>

<style>
  .board {
    position: relative;
    height: 100%;
    padding: 4px;
  }

  svg {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
  }

  path {
    stroke: #8d9793;
    stroke-width: 0.4;
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
  }

  .surround {
    fill: #17201e;
    stroke: none;
  }

  .bed-even {
    fill: #17201e;
  }

  .bed-odd {
    fill: #efdfbf;
  }

  .ring-even {
    fill: #d1401d;
  }

  .ring-odd {
    fill: #1f9d61;
  }

  /* Marked segments stand out because the others step back. */
  .dimmed {
    fill-opacity: 0.45;
  }

  @media (hover: hover) {
    path:not(.surround):hover {
      filter: brightness(1.18);
    }
  }

  path:not(.surround):active {
    fill: #ffd54a !important;
  }

  text {
    fill: #eef6f3;
    font: 700 9px var(--font-display);
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }

  button {
    position: absolute;
    top: 0;
    display: grid;
    place-items: center;
    min-width: 56px;
    height: 48px;
  }

  button:disabled {
    color: var(--line);
    cursor: default;
  }

  .undo {
    left: 0;
  }

  .miss {
    right: 0;
    padding: 0 10px;
    font: 700 1.375rem/1 var(--font-display);
  }
</style>
