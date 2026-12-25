<script lang="ts">
  import Dialog from '../components/Dialog.svelte';
  import type { Sheet } from '../components/History.svelte';
  import PlayLayout from '../components/PlayLayout.svelte';
  import Result from '../components/Result.svelte';
  import Scoreboard from '../components/Scoreboard.svelte';
  import VisitBar from '../components/VisitBar.svelte';
  import type { Dart } from '../lib/darts';
  import { average, checkTotal, liveRemaining, replay, visitPoints, type X01Event, type X01Visit } from '../lib/games/x01';
  import { t } from '../lib/i18n';
  import { match as store, type X01Match } from '../lib/match.svelte';

  let { match }: { match: X01Match } = $props();

  const config = $derived(match.config);
  const game = $derived(replay(config, match.players.length, match.inputs));

  /** Leg, set or place that was just won and is waiting to be confirmed. */
  let won = $state<Exclude<X01Event, { type: 'bust' }> | null>(null);
  /** Finishing total that still needs the number of darts. */
  let finish = $state<{ points: number; minDarts: number } | null>(null);
  /** Number pad: the digits typed so far, and why the last number was not accepted. */
  let typed = $state('');
  let error = $state('');

  $effect(() => {
    if (typed) error = '';
  });

  const bust = $derived(game.event?.type === 'bust' ? t.x01.bust(match.players[game.event.player]!.name) : '');
  const isIn = $derived(
    game.players[game.current]!.isIn || game.visit.some((dart) => dart.multiplier === 2 && dart.number > 0),
  );
  const status = $derived(legName(game));

  const rows = $derived(
    game.players.map((player, index) => ({
      score: index === game.current ? liveRemaining(game) : player.remaining,
      stats: [
        `${t.x01.average} ${average(player).toFixed(1)}`,
        ...(player.lastVisit === null ? [] : [`${t.x01.last} ${player.lastVisit}`]),
      ],
      counts: [
        ...(game.ranking.includes(index) ? [{ label: t.x01.rank, value: rankOf(index) }] : []),
        ...(config.sets > 1 ? [{ label: t.x01.setsShort, value: player.sets }] : []),
        ...(config.legs > 1 ? [{ label: t.x01.legsShort, value: player.legs }] : []),
      ],
    })),
  );

  const results = $derived([
    ...(game.ranking.length > 1 ? [{ label: t.x01.rank, values: game.players.map((_, index) => rankOf(index)) }] : []),
    ...(config.sets > 1 ? [{ label: t.x01.setsShort, values: game.players.map((p) => p.sets) }] : []),
    ...(config.sets === 1 && config.legs > 1 ? [{ label: t.x01.legsShort, values: game.players.map((p) => p.legs) }] : []),
    { label: t.x01.statAverage, values: game.players.map((p) => average(p).toFixed(1)) },
    { label: t.x01.statBestVisit, values: game.players.map((p) => p.bestVisit) },
    { label: t.x01.statBestFinish, values: game.players.map((p) => p.bestFinish || '–') },
    { label: t.x01.stat180, values: game.players.map((p) => p.count180) },
    { label: t.x01.statDarts, values: game.players.map((p) => p.darts) },
  ]);

  /** One table per leg, the current leg first. */
  const sheets = $derived.by(() => {
    const legs = new Map<string, X01Visit[]>();
    for (const visit of game.history) {
      const key = `${visit.setIndex}/${visit.legIndex}`;
      legs.set(key, [...(legs.get(key) ?? []), visit]);
    }
    return [...legs.values()].reverse().map((visits): Sheet => {
      const columns = match.players.map((_, player) => visits.filter((visit) => visit.player === player));
      return {
        title: legName(visits[0]!),
        columns: columns.map((column) => column.map((visit) => (visit.bust ? t.x01.bustShort : visit.points))),
        footer: {
          label: t.x01.rest,
          values: columns.map((column, player) => column.at(-1)?.remaining ?? (wasDone(player, visits[0]!) ? 0 : config.start)),
        },
      };
    });
  });

  function rankOf(player: number): number {
    return game.ranking.indexOf(player) + 1;
  }

  /** Whether the player had already finished the match before this visit. */
  function wasDone(player: number, visit: X01Visit): boolean {
    const later = game.history.slice(game.history.indexOf(visit));
    return game.ranking.includes(player) && !later.some((each) => each.player === player);
  }

  function legName({ setIndex, legIndex }: { setIndex: number; legIndex: number }): string {
    if (config.sets > 1) return t.x01.setAndLeg(setIndex + 1, legIndex + 1);
    return config.legs > 1 ? t.x01.leg(legIndex + 1) : '';
  }

  function afterInput() {
    error = '';
    typed = '';
    won = game.event && game.event.type !== 'bust' && !game.finished ? game.event : null;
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
    const check = checkTotal(game, config, points);
    if (check.type === 'impossible') error = t.input.impossible(points);
    else if (check.type === 'finish') finish = { points, minDarts: check.minDarts };
    else addTotal(points, 3, check.type === 'bust');
  }

  function onundo() {
    won = null;
    error = '';
    store.undo();
  }
</script>

{#if game.finished}
  <Result
    players={match.players}
    winners={game.ranking.slice(0, 1)}
    rows={results}
    {sheets}
    onagain={() => store.startX01(config, match.players)}
    onfinishplaying={!config.finishPlaying && match.players.length > 2 ? store.finishPlaying : undefined}
    {onundo}
  />
{:else}
  <PlayLayout
    game="x01"
    title={config.start}
    {status}
    players={match.players}
    {sheets}
    canUndo={match.inputs.length > 0}
    {onundo}
    {onthrow}
    {onenter}
    bind:typed
    paused={!!won || !!finish}
  >
    {#snippet visit()}
      <VisitBar
        darts={game.visit}
        score={typed || visitPoints(game)}
        typing={!!typed}
        note={error || bust || (isIn ? t.play.toThrow(match.players[game.current]!.name) : t.x01.needsDouble)}
        alert={!!(error || bust)}
      />
    {/snippet}
    {#snippet score()}<Scoreboard players={match.players} current={game.current} {rows} />{/snippet}
  </PlayLayout>

  {#if won}
    {const name = $derived(match.players[won.player]!.name)}
    {const rank = $derived(rankOf(won.player))}
    <Dialog
      title={won.type === 'place'
        ? rank === 1
          ? t.play.won(name)
          : t.x01.placed(name, rank)
        : won.type === 'set'
          ? t.x01.wonSet(name)
          : t.x01.wonLeg(name)}
      text={t.x01.inDarts(won.darts)}
      onclose={() => (won = null)}
    >
      <button class="button" onclick={onundo}>{t.common.undo}</button>
      <button class="button primary" onclick={() => (won = null)}>
        {won.type === 'place' ? t.x01.playOn : t.x01.nextLeg}
      </button>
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
