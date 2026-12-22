<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../lib/i18n';
  import { match } from '../lib/match.svelte';
  import type { GameId } from '../lib/modes';
  import { players, type Player } from '../lib/players.svelte';
  import { go } from '../lib/router.svelte';
  import { saveSettings, settings } from '../lib/settings.svelte';
  import BackLink from './BackLink.svelte';
  import Dialog from './Dialog.svelte';
  import InfoButton from './InfoButton.svelte';
  import PlayerPicker from './PlayerPicker.svelte';

  interface Props {
    game: GameId;
    /** Fewest players needed, 0 for modes that do not ask for players. */
    minPlayers: number;
    onstart: (players: Player[]) => void;
    /** Settings of the game. Gets the selected players. */
    children: Snippet<[Player[]]>;
  }

  let { game, minPlayers, onstart, children }: Props = $props();

  let confirming = $state(false);

  // Players may have been deleted since they were last selected.
  settings.selected = settings.selected.filter((id) => players.list.some((player) => player.id === id));

  const chosen = $derived(
    settings.selected.map((id) => players.list.find((player) => player.id === id)).filter((p): p is Player => !!p),
  );
  const isReady = $derived(chosen.length >= minPlayers);

  function start() {
    onstart(minPlayers ? chosen : []);
    saveSettings();
    go('play');
  }
</script>

<BackLink />
<div class="title">
  <h1>{t.modes[game].name}</h1>
  <InfoButton {game} />
</div>
<p>{t.modes[game].about}</p>

<div class={{ setup: true, wide: minPlayers }}>
  {#if minPlayers}<PlayerPicker bind:selected={settings.selected} />{/if}

  <div class="options">
    {@render children(chosen)}
    <button
      class="button primary"
      disabled={!isReady}
      onclick={() => (match.isUnfinished ? (confirming = true) : start())}
    >
      {isReady ? t.setup.start : t.setup.startNeedsPlayers(minPlayers)}
    </button>
  </div>
</div>

{#if confirming}
  <Dialog title={t.setup.replaceTitle} text={t.setup.replaceText} onclose={() => (confirming = false)}>
    <button class="button" onclick={() => (confirming = false)}>{t.common.cancel}</button>
    <button class="button primary" onclick={start}>{t.setup.replaceConfirm}</button>
  </Dialog>
{/if}

<style>
  .title {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  p {
    margin-top: 4px;
    color: var(--muted);
  }

  .setup {
    display: grid;
    gap: 24px 64px;
    margin-top: 28px;
  }

  .options {
    display: grid;
    align-content: start;
    gap: 24px;
    max-width: 520px;
  }

  .primary {
    min-height: 56px;
    font-size: 1.125rem;
  }

  @media (min-width: 760px) {
    .wide {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
