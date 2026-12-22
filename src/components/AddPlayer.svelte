<script lang="ts">
  import { t } from '../lib/i18n';
  import { MAX_NAME_LENGTH, players, type Player } from '../lib/players.svelte';

  let { onadd }: { onadd?: (player: Player) => void } = $props();

  let name = $state('');
  let error = $state('');
  const id = $props.id();

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const result = players.add(name);
    if (result === 'empty') error = t.players.errorEmpty;
    else if (result === 'duplicate') error = t.players.errorDuplicate(name.trim());
    else {
      name = '';
      error = '';
      onadd?.(result);
    }
  }
</script>

<form onsubmit={submit}>
  <label for={id}>{t.players.name}</label>
  <div class="row">
    <input
      {id}
      bind:value={name}
      oninput={() => (error = '')}
      maxlength={MAX_NAME_LENGTH}
      autocomplete="off"
      autocapitalize="words"
      enterkeyhint="done"
      aria-invalid={!!error}
      aria-describedby="{id}-error"
    />
    <button class="button">{t.common.add}</button>
  </div>
  <p id="{id}-error" role="alert">{error}</p>
</form>

<style>
  form {
    max-width: 420px;
  }

  label {
    display: block;
    margin-bottom: 6px;
    font-weight: 600;
  }

  .row {
    display: flex;
    gap: 8px;
  }

  input {
    flex: 1;
    min-width: 0;
    height: 48px;
    padding: 0 14px;
    border: 1px solid var(--muted);
    border-radius: var(--radius);
    background: var(--surface);
  }

  p {
    min-height: 1.5em;
    margin-top: 4px;
    color: var(--accent);
    font-size: 0.9375rem;
  }
</style>
