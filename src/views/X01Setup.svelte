<script lang="ts">
  import BackLink from '../components/BackLink.svelte';
  import Choice from '../components/Choice.svelte';
  import Dialog from '../components/Dialog.svelte';
  import PlayerPicker from '../components/PlayerPicker.svelte';
  import Stepper from '../components/Stepper.svelte';
  import { t } from '../lib/i18n';
  import { match } from '../lib/match.svelte';
  import { players, type Player } from '../lib/players.svelte';
  import { go } from '../lib/router.svelte';
  import { saveSettings, settings } from '../lib/settings.svelte';

  const STARTS = [101, 301, 501, 701, 1001].map((value) => ({ value, label: String(value) }));

  let confirming = $state(false);

  // Players may have been deleted since they were last selected.
  settings.selected = settings.selected.filter((id) => players.list.some((player) => player.id === id));

  const chosen = $derived(
    settings.selected.map((id) => players.list.find((player) => player.id === id)).filter((p): p is Player => !!p),
  );

  function start() {
    saveSettings();
    match.start(settings.x01, chosen);
    go('play');
  }
</script>

<BackLink />
<h1>{t.x01.title}</h1>

<div class="setup">
  <PlayerPicker bind:selected={settings.selected} />

  <div class="options">
    <Choice label={t.x01.startScore} options={STARTS} bind:value={settings.x01.start} />
    <Choice
      label={t.x01.in}
      options={[
        { value: 'straight', label: t.x01.straight },
        { value: 'double', label: t.x01.double },
      ]}
      bind:value={settings.x01.inRule}
    />
    <Choice
      label={t.x01.out}
      options={[
        { value: 'straight', label: t.x01.straight },
        { value: 'double', label: t.x01.double },
        { value: 'master', label: t.x01.master },
      ]}
      bind:value={settings.x01.outRule}
    />
    <div class="steppers">
      <Stepper label={t.x01.legs} bind:value={settings.x01.legs} />
      <Stepper label={t.x01.sets} bind:value={settings.x01.sets} />
    </div>
    <button
      class="button primary"
      disabled={!chosen.length}
      onclick={() => (match.isUnfinished ? (confirming = true) : start())}
    >
      {chosen.length ? t.setup.start : t.setup.startNeedsPlayers}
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
  .setup {
    display: grid;
    gap: 24px 64px;
    margin-top: 28px;
  }

  .options {
    display: grid;
    align-content: start;
    gap: 24px;
  }

  .steppers {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
  }

  .primary {
    min-height: 56px;
    font-size: 1.125rem;
  }

  @media (min-width: 760px) {
    .setup {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
