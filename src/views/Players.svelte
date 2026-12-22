<script lang="ts">
  import BackLink from '../components/BackLink.svelte';
  import AddPlayer from '../components/AddPlayer.svelte';
  import Dialog from '../components/Dialog.svelte';
  import Icon from '../components/Icon.svelte';
  import { t } from '../lib/i18n';
  import { players, type Player } from '../lib/players.svelte';
  import { isModeId } from '../lib/modes';
  import { router } from '../lib/router.svelte';

  let removing = $state<Player | null>(null);
</script>

<BackLink to={router.previous === 'x01' || isModeId(router.previous) ? router.previous : 'home'} />
<h1>{t.players.title}</h1>
<p class="about">{t.players.about}</p>

<AddPlayer />

{#if players.list.length}
  <ul>
    {#each players.list as player (player.id)}
      <li>
        {player.name}
        <button aria-label={t.players.remove(player.name)} onclick={() => (removing = player)}>
          <Icon name="trash" size={22} />
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p class="about">{t.players.empty}</p>
{/if}

{#if removing}
  {const player = $derived(removing)}
  <Dialog title={t.players.removeTitle(player.name)} text={t.players.removeText} onclose={() => (removing = null)}>
    <button class="button" onclick={() => (removing = null)}>{t.common.cancel}</button>
    <button
      class="button primary"
      onclick={() => {
        players.remove(player.id);
        removing = null;
      }}>{t.players.removeConfirm}</button
    >
  </Dialog>
{/if}

<style>
  .about {
    margin: 8px 0 24px;
    color: var(--muted);
  }

  ul {
    max-width: 420px;
    margin-top: 8px;
    border-top: 1px solid var(--line);
  }

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 56px;
    border-bottom: 1px solid var(--line);
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  li button {
    display: grid;
    place-items: center;
    flex: none;
    width: 48px;
    height: 48px;
    color: var(--muted);
  }

  li button:hover {
    color: var(--accent);
  }
</style>
