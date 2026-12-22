<script lang="ts">
  import { t } from '../lib/i18n';
  import { players } from '../lib/players.svelte';
  import AddPlayer from './AddPlayer.svelte';

  /** Ids of the selected players, in throwing order. */
  let { selected = $bindable() }: { selected: string[] } = $props();

  function toggle(id: string) {
    selected = selected.includes(id) ? selected.filter((each) => each !== id) : [...selected, id];
  }
</script>

<section>
  <h2>{t.setup.players}</h2>
  <p>{players.list.length ? t.setup.playersHint : t.setup.noPlayers}</p>

  {#if players.list.length}
    <ul>
      {#each players.list as player (player.id)}
        {const position = $derived(selected.indexOf(player.id))}
        <li>
          <button aria-pressed={position >= 0} onclick={() => toggle(player.id)}>
            <span class="order">{position >= 0 ? position + 1 : ''}</span>
            {player.name}
          </button>
        </li>
      {/each}
    </ul>
  {/if}

  <AddPlayer onadd={(player) => (selected = [...selected, player.id])} />
</section>

<style>
  p {
    margin: 4px 0 16px;
    color: var(--muted);
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 24px;
  }

  button {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 18px 0 10px;
    border: 1px solid var(--line);
    border-radius: 24px;
    background: var(--surface);
    font-weight: 600;
  }

  button:hover {
    border-color: var(--muted);
  }

  button[aria-pressed='true'] {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--bg);
  }

  .order {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 1px solid var(--line);
    border-radius: 50%;
    font-size: 0.9375rem;
    font-variant-numeric: tabular-nums;
  }

  button[aria-pressed='true'] .order {
    border-color: transparent;
    background: var(--bg);
    color: var(--ink);
  }
</style>
