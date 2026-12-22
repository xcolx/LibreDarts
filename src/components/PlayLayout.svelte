<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Dart } from '../lib/darts';
  import { t } from '../lib/i18n';
  import type { GameId } from '../lib/modes';
  import type { Mark } from '../lib/modes/mode';
  import type { Player } from '../lib/players.svelte';
  import { href } from '../lib/router.svelte';
  import { settings } from '../lib/settings.svelte';
  import { keepAwake } from '../lib/wake-lock';
  import Dartboard from './Dartboard.svelte';
  import type { Sheet } from './History.svelte';
  import HistoryButton from './HistoryButton.svelte';
  import Icon from './Icon.svelte';
  import InfoButton from './InfoButton.svelte';
  import InputSwitch from './InputSwitch.svelte';
  import Keypad from './Keypad.svelte';
  import NumberPad from './NumberPad.svelte';

  interface Props {
    game: GameId;
    title: string | number;
    status?: string;
    players: Player[];
    sheets: Sheet[];
    marks?: Mark[];
    canUndo: boolean;
    onundo: () => void;
    onthrow: (dart: Dart) => void;
    /** Takes the total of a visit. Without it there is no number pad. */
    onenter?: (points: number) => void;
    /** Digits typed on the number pad. */
    typed?: string;
    /** Ignores the keyboard while the page shows a dialog. */
    paused?: boolean;
    visit: Snippet;
    score: Snippet;
  }

  let {
    game,
    title,
    status,
    players,
    sheets,
    marks = [],
    canUndo,
    onundo,
    onthrow,
    onenter,
    typed = $bindable(''),
    paused = false,
    visit,
    score,
  }: Props = $props();

  let dialogOpen = $state(false);
  const mode = $derived(settings.inputMode === 'number' && !onenter ? 'keypad' : settings.inputMode);

  $effect(() => {
    if (mode !== 'number') typed = '';
  });
</script>

<main {@attach keepAwake}>
  <header>
    <a href={href('home')} aria-label={t.nav.back}><Icon name="back" /></a>
    <h1>{title}<span>{status}</span></h1>
    <InfoButton {game} onopen={(open) => (dialogOpen = open)} />
    <HistoryButton class="icon-button" {players} {sheets} onopen={(open) => (dialogOpen = open)}>
      <Icon name="history" />
    </HistoryButton>
    <InputSwitch current={mode} modes={onenter ? ['keypad', 'board', 'number'] : ['keypad', 'board']} />
  </header>

  <section class="visit panel">{@render visit()}</section>
  <section class="score panel">{@render score()}</section>
  <section class={{ input: true, panel: mode !== 'board' }}>
    {#if mode === 'number' && onenter}
      <NumberPad bind:value={typed} {onenter} {onundo} {canUndo} paused={paused || dialogOpen} />
    {:else if mode === 'board'}
      <Dartboard {onthrow} {onundo} {canUndo} {marks} />
    {:else}
      <Keypad {onthrow} {onundo} {canUndo} {marks} />
    {/if}
  </section>
</main>

<style>
  main {
    --gap: clamp(8px, 2vmin, 20px);
    --edge: clamp(12px, 3vmin, 32px);
    display: grid;
    gap: var(--gap);
    grid-template: 'header' auto 'visit' auto 'score' minmax(110px, 2fr) 'input' minmax(0, 3.4fr) / minmax(0, 1fr);
    height: 100dvh;
    padding: max(8px, env(safe-area-inset-top)) max(var(--edge), env(safe-area-inset-right))
      max(var(--edge), env(safe-area-inset-bottom)) max(var(--edge), env(safe-area-inset-left));
    overflow: hidden;
  }

  header {
    grid-area: header;
    display: flex;
    align-items: center;
  }

  header a,
  header :global(.icon-button) {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: var(--radius);
  }

  header a {
    margin-left: -10px;
  }

  header :global(.icon-button) {
    color: var(--muted);
  }

  header :global(.icon-button:hover) {
    color: var(--ink);
  }

  h1 {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 1.375rem;
    line-height: 1.05;
  }

  h1 span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--muted);
    font: 400 0.875rem/1.2 var(--font-body);
  }

  .panel {
    border: 1px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
  }

  .score {
    grid-area: score;
    min-height: 0;
  }

  .visit {
    grid-area: visit;
    container-type: inline-size;
    background: var(--surface);
  }

  .input {
    grid-area: input;
    min-height: 0;
  }

  @media (min-aspect-ratio: 1/1) {
    main {
      grid-template: 'header input' auto 'visit input' auto 'score input' minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1.15fr);
      padding-top: max(var(--edge), env(safe-area-inset-top));
    }
  }

  @media (max-width: 400px) {
    header {
      --icon-width: 38px;
    }

    header :global(button),
    header a {
      width: var(--icon-width);
    }
  }
</style>
