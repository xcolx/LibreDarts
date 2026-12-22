<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../lib/i18n';
  import type { Player } from '../lib/players.svelte';
  import Dialog from './Dialog.svelte';
  import History, { type Sheet } from './History.svelte';

  interface Props {
    players: Player[];
    sheets: Sheet[];
    class: string;
    /** Tells the page when the history is open. */
    onopen?: (open: boolean) => void;
    children: Snippet;
  }

  let { players, sheets, class: className, onopen, children }: Props = $props();

  let open = $state(false);

  function set(value: boolean) {
    open = value;
    onopen?.(value);
  }
</script>

<button class={className} aria-label={t.play.history} title={t.play.history} onclick={() => set(true)}>
  {@render children()}
</button>

{#if open}
  <Dialog title={t.play.history} onclose={() => set(false)}>
    {#snippet body()}<History {players} {sheets} />{/snippet}
    <button class="button" onclick={() => set(false)}>{t.common.close}</button>
  </Dialog>
{/if}
