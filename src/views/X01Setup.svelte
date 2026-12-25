<script lang="ts">
  import Choice from '../components/Choice.svelte';
  import SetupPage from '../components/SetupPage.svelte';
  import Stepper from '../components/Stepper.svelte';
  import Switch from '../components/Switch.svelte';
  import { t } from '../lib/i18n';
  import { match } from '../lib/match.svelte';
  import { settings } from '../lib/settings.svelte';

  const STARTS = [101, 301, 501, 701, 1001].map((value) => ({ value, label: String(value) }));
</script>

<SetupPage game="x01" minPlayers={1} onstart={(players) => match.startX01(settings.x01, players)}>
  {#snippet children()}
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
    <Switch
      label={t.x01.finishPlaying}
      about={t.x01.finishPlayingAbout}
      bind:value={() => !!settings.x01.finishPlaying, (value) => (settings.x01.finishPlaying = value)}
    />
  {/snippet}
</SetupPage>

<style>
  .steppers {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
  }
</style>
