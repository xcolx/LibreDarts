<script lang="ts">
  import { t } from '../lib/i18n';
  import Icon from './Icon.svelte';

  interface Props {
    /** The digits typed so far. */
    value: string;
    onenter: (points: number) => void;
    onundo: () => void;
    canUndo: boolean;
    /** Ignores the physical keyboard, for example while a dialog is open. */
    paused: boolean;
  }

  let { value = $bindable(), onenter, onundo, canUndo, paused }: Props = $props();

  function type(digit: string) {
    const next = value === '0' ? digit : value + digit;
    if (next.length <= 3) value = next;
  }

  function erase() {
    value = value.slice(0, -1);
  }

  function enter() {
    if (!value) return;
    const points = Number(value);
    value = '';
    onenter(points);
  }

  function onkeydown(event: KeyboardEvent) {
    if (paused || event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^\d$/.test(event.key)) type(event.key);
    else if (event.key === 'Backspace') erase();
    else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) enter();
    else return;
    event.preventDefault();
  }
</script>

<svelte:window {onkeydown} />

<div class="pad">
  {#each ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as digit (digit)}
    <button class="digit" onclick={() => type(digit)}>{digit}</button>
  {/each}
  <button aria-label={t.common.undo} disabled={!canUndo} onclick={onundo}><Icon name="undo" size={28} /></button>
  <button class="digit" onclick={() => type('0')}>0</button>
  <button aria-label={t.input.erase} disabled={!value} onclick={erase}><Icon name="erase" size={28} /></button>
  <button class="enter" disabled={!value} onclick={enter}>{t.input.enter}</button>
</div>

<style>
  .pad {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-auto-rows: minmax(0, 1fr);
    gap: 1px;
    height: 100%;
    background: var(--line);
  }

  button {
    display: grid;
    place-items: center;
    background: var(--bg);
  }

  @media (hover: hover) {
    button:hover:not(:disabled):not(.enter) {
      background: var(--surface);
    }
  }

  button:active:not(:disabled):not(.enter) {
    background: var(--line);
  }

  button:focus-visible {
    outline-offset: -3px;
  }

  button:disabled {
    color: var(--line);
    cursor: default;
  }

  .digit {
    font: 700 clamp(1.75rem, 6vmin, 2.75rem) / 1 var(--font-display);
  }

  .enter {
    grid-column: 1 / -1;
    background: var(--accent);
    color: var(--on-accent);
    font: 700 1.75rem/1 var(--font-display);
  }

  .enter:disabled {
    background: var(--surface);
    color: var(--muted);
  }
</style>
