<script lang="ts">
  import Dialog from '../components/Dialog.svelte';
  import type { Sheet } from '../components/History.svelte';
  import PlayLayout from '../components/PlayLayout.svelte';
  import Result from '../components/Result.svelte';
  import Scoreboard from '../components/Scoreboard.svelte';
  import VisitBar from '../components/VisitBar.svelte';
  import { isPossibleTotal } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import { match as store, type ModeMatch } from '../lib/match.svelte';
  import { modes } from '../lib/modes';
  import { replayMode } from '../lib/modes/mode';

  let { match }: { match: ModeMatch } = $props();

  const mode = $derived(modes[match.game]);
  const game = $derived(replayMode(mode, match.config, match.players.length, match.inputs));
  const display = $derived(mode.display(game, match.config));
  const sheets = $derived<Sheet[]>(
    game.log.some((visits: unknown[]) => visits.length)
      ? [
          {
            columns: game.log,
            footer: display.roundScores
              ? undefined
              : { label: t.play.score, values: display.players.map(({ score }) => score) },
          },
        ]
      : [],
  );

  let typed = $state('');
  let error = $state('');

  $effect(() => {
    if (typed) error = '';
  });

  function onundo() {
    error = '';
    store.undo();
  }

  function onenter(points: number) {
    error = isPossibleTotal(points) ? '' : t.input.impossible(points);
    if (!error) store.add({ type: 'total', points, darts: 3 });
  }
</script>

{#if game.finished}
  <Result
    players={match.players}
    winners={game.winners}
    rows={mode.results(game, match.config)}
    {sheets}
    onagain={() => store.startMode(match.game, match.config, match.players)}
    {onundo}
  />
{:else}
  <PlayLayout
    game={match.game}
    title={t.modes[match.game].name}
    status={display.status}
    players={match.players}
    {sheets}
    marks={display.marks}
    canUndo={match.inputs.length > 0}
    {onundo}
    onthrow={(dart) => {
      error = '';
      store.add({ type: 'dart', dart });
    }}
    onenter={mode.acceptsTotal ? onenter : undefined}
    bind:typed
    paused={!!display.question}
  >
    {#snippet visit()}
      <VisitBar
        darts={game.visit}
        score={typed || display.value}
        scoreLabel={typed ? undefined : display.valueLabel}
        typing={!!typed}
        note={error ||
          (match.players.length > 1 ? t.play.toThrow(match.players[game.current]!.name) : t.play.yourThrow)}
        alert={!!error}
      />
    {/snippet}
    {#snippet score()}
      {#if mode.Board}
        <mode.Board {game} config={match.config} players={match.players} />
      {:else}
        <Scoreboard players={match.players} current={game.current} rows={display.players} />
      {/if}
    {/snippet}
  </PlayLayout>

  {#if display.question}
    {const { title, text, players } = $derived(display.question)}
    <Dialog {title} {text} onclose={onundo}>
      <button class="button" onclick={onundo}>{t.common.undo}</button>
      {#each players as player (player)}
        <button class="button primary" onclick={() => store.add({ type: 'player', player })}>
          {match.players[player]!.name}
        </button>
      {/each}
    </Dialog>
  {/if}
{/if}
