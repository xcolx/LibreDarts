<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    text?: string;
    /** Called when the dialog is dismissed with Escape. */
    onclose: () => void;
    /** Longer content, scrolls when it does not fit. */
    body?: Snippet;
    children: Snippet;
  }

  let { title, text, onclose, body, children }: Props = $props();

  function open(dialog: HTMLDialogElement) {
    dialog.showModal();
    dialog.querySelector<HTMLElement>('.actions button')?.focus();
  }
</script>

<dialog
  class={{ wide: body }}
  {@attach open}
  aria-label={title}
  oncancel={(event) => {
    event.preventDefault();
    onclose();
  }}
>
  <h2>{title}</h2>
  {#if text}<p>{text}</p>{/if}
  {#if body}<div class="body">{@render body()}</div>{/if}
  <div class="actions">{@render children()}</div>
</dialog>

<style>
  dialog {
    width: min(420px, calc(100vw - 32px));
    padding: 24px;
    border: 0;
    border-radius: 16px;
    background: var(--surface);
    color: var(--ink);
  }

  .wide {
    width: min(640px, calc(100vw - 32px));
  }

  dialog[open] {
    display: flex;
    flex-direction: column;
    max-height: calc(100dvh - 32px);
  }

  .body {
    min-height: 0;
    margin-top: 12px;
    overflow: auto;
  }

  dialog::backdrop {
    background: rgb(10 18 16 / 0.6);
  }

  h2 {
    font-size: 1.75rem;
  }

  p {
    margin-top: 8px;
    color: var(--muted);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
  }

  .actions > :global(.button) {
    flex: 1 1 auto;
  }
</style>
