<script lang="ts">
  import { t } from '../lib/i18n';
  import type { GameId } from '../lib/modes';
  import Dialog from './Dialog.svelte';
  import Icon from './Icon.svelte';

  /** Shows the rules of a game. `onopen` tells the page when the rules are open. */
  let { game, onopen }: { game: GameId; onopen?: (open: boolean) => void } = $props();

  let open = $state(false);
  const label = $derived(`${t.play.rules}: ${t.modes[game].name}`);

  function set(value: boolean) {
    open = value;
    onopen?.(value);
  }
</script>

<button class="info" aria-label={label} title={t.play.rules} onclick={() => set(true)}><Icon name="info" /></button>

{#if open}
  <Dialog title={t.modes[game].name} onclose={() => set(false)}>
    {#snippet body()}
      <ul>
        {#each t.modes[game].rules as rule (rule)}<li>{rule}</li>{/each}
      </ul>
    {/snippet}
    <button class="button" onclick={() => set(false)}>{t.common.close}</button>
  </Dialog>
{/if}

<style>
  .info {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: var(--radius);
    color: var(--muted);
  }

  .info:hover {
    color: var(--ink);
  }

  ul {
    display: grid;
    gap: 12px;
    padding-left: 1.1em;
    list-style: disc;
  }

  li::marker {
    color: var(--accent);
  }
</style>
