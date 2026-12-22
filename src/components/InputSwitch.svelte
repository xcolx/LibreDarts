<script lang="ts">
  import { t } from '../lib/i18n';
  import { saveSettings, settings, type InputMode } from '../lib/settings.svelte';
  import Icon from './Icon.svelte';

  const MODES: InputMode[] = ['keypad', 'board', 'number'];
</script>

<div role="group" aria-label={t.input.label}>
  {#each MODES as mode (mode)}
    <button
      aria-label={t.input[mode]}
      title={t.input[mode]}
      aria-pressed={settings.inputMode === mode}
      onclick={() => {
        settings.inputMode = mode;
        saveSettings();
      }}
    >
      <Icon name={mode} size={22} />
    </button>
  {/each}
</div>

<style>
  div {
    display: flex;
  }

  button {
    display: grid;
    place-items: center;
    width: 46px;
    height: 44px;
    border-radius: var(--radius);
    color: var(--muted);
  }

  button:hover {
    color: var(--ink);
  }

  button[aria-pressed='true'] {
    background: var(--ink);
    color: var(--bg);
  }
</style>
