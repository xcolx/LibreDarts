<script lang="ts">
  import Dartboard from '../components/Dartboard.svelte';
  import Dialog from '../components/Dialog.svelte';
  import History from '../components/History.svelte';
  import Icon from '../components/Icon.svelte';
  import InputSwitch from '../components/InputSwitch.svelte';
  import Keypad from '../components/Keypad.svelte';
  import NumberPad from '../components/NumberPad.svelte';
  import Scoreboard from '../components/Scoreboard.svelte';
  import VisitBar from '../components/VisitBar.svelte';
  import X01Result from '../components/X01Result.svelte';
  import type { Dart } from '../lib/darts';
  import { checkTotal, replay, type X01Event } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import { match as store, type Match } from '../lib/match.svelte';
  import { href } from '../lib/router.svelte';
  import { settings } from '../lib/settings.svelte';
  import { keepAwake } from '../lib/wake-lock';

  let { match }: { match: Match } = $props();

  const game = $derived(replay(match.config, match.players.length, match.inputs));

  /** Leg or set that was just won and is waiting to be confirmed. */
  let won = $state<Exclude<X01Event, { type: 'bust' }> | null>(null);
  /** Finishing total that still needs the number of darts. */
  let finish = $state<{ points: number; minDarts: number } | null>(null);

  let showHistory = $state(false);

  /** Number pad: the digits typed so far, and why the last number was not accepted. */
  let typed = $state('');
  let error = $state('');

  $effect(() => {
    if (typed) error = '';
  });

  function afterInput() {
    error = '';
    typed = '';
    won = game.event?.type === 'leg' || game.event?.type === 'set' ? game.event : null;
  }

  function onthrow(dart: Dart) {
    store.add({ type: 'dart', dart });
    afterInput();
  }

  function addTotal(points: number, darts = 3, bust = false) {
    finish = null;
    store.add(bust ? { type: 'total', points, darts, bust } : { type: 'total', points, darts });
    afterInput();
  }

  function onenter(points: number) {
    const check = checkTotal(game, match.config, points);
    if (check.type === 'impossible') error = t.input.impossible(points);
    else if (check.type === 'finish') finish = { points, minDarts: check.minDarts };
    else addTotal(points, 3, check.type === 'bust');
  }

  function onundo() {
    won = null;
    error = '';
    store.undo();
  }

  const input = $derived({ onundo, canUndo: match.inputs.length > 0 });
</script>

{#if game.winner !== null}
  <X01Result
    config={match.config}
    players={match.players}
    state={game}
    onagain={() => store.start(match.config, match.players)}
    {onundo}
    onhistory={() => (showHistory = true)}
  />
{:else}
  <main {@attach keepAwake}>
    <header>
      <a href={href('home')} aria-label={t.nav.back}><Icon name="back" /></a>
      <h1>
        {match.config.start}
        <span>
          {#if match.config.sets > 1}
            {t.x01.setAndLeg(game.setIndex + 1, game.legIndex + 1)}
          {:else if match.config.legs > 1}
            {t.x01.leg(game.legIndex + 1)}
          {/if}
        </span>
      </h1>
      <button class="open-history" aria-label={t.x01.history} title={t.x01.history} onclick={() => (showHistory = true)}>
        <Icon name="history" />
      </button>
      <InputSwitch />
    </header>

    <section class="visit panel">
      <VisitBar
        players={match.players}
        state={game}
        typed={settings.inputMode === 'number' ? typed : ''}
        {error}
      />
    </section>
    <section class="score panel"><Scoreboard config={match.config} players={match.players} state={game} /></section>

    <section class={{ input: true, panel: settings.inputMode !== 'board' }}>
      {#if settings.inputMode === 'keypad'}
        <Keypad {onthrow} {...input} />
      {:else if settings.inputMode === 'board'}
        <Dartboard {onthrow} {...input} />
      {:else}
        <NumberPad bind:value={typed} {onenter} {...input} paused={!!won || !!finish || showHistory} />
      {/if}
    </section>
  </main>

  {#if won}
    {const name = $derived(match.players[won.player]!.name)}
    <Dialog
      title={won.type === 'set' ? t.x01.wonSet(name) : t.x01.wonLeg(name)}
      text={t.x01.inDarts(won.darts)}
      onclose={() => (won = null)}
    >
      <button class="button" onclick={onundo}>{t.common.undo}</button>
      <button class="button primary" onclick={() => (won = null)}>{t.x01.nextLeg}</button>
    </Dialog>
  {:else if finish}
    {const { points, minDarts } = $derived(finish)}
    <Dialog title={t.x01.finishTitle} onclose={() => (finish = null)}>
      {#each [1, 2, 3].filter((darts) => darts >= minDarts) as darts (darts)}
        <button class="button primary" onclick={() => addTotal(points, darts)}>{darts}</button>
      {/each}
      <button class="button" onclick={() => addTotal(points, 3, true)}>{t.x01.finishBust}</button>
    </Dialog>
  {/if}
{/if}

{#if showHistory}
  <Dialog title={t.x01.history} onclose={() => (showHistory = false)}>
    {#snippet body()}
      <History config={match.config} players={match.players} visits={game.history} />
    {/snippet}
    <button class="button" onclick={() => (showHistory = false)}>{t.common.close}</button>
  </Dialog>
{/if}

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
    gap: 4px;
  }

  header a,
  .open-history {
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

  .open-history {
    color: var(--muted);
  }

  .open-history:hover {
    color: var(--ink);
  }

  h1 {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 8px;
    min-width: 0;
    font-size: 1.5rem;
    line-height: 1;
  }

  h1 span {
    color: var(--muted);
    font: 400 0.9375rem/1.2 var(--font-body);
    white-space: nowrap;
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
</style>
