<script lang="ts">
  import Choice from '../components/Choice.svelte';
  import SetupPage from '../components/SetupPage.svelte';
  import Switch from '../components/Switch.svelte';
  import { match } from '../lib/match.svelte';
  import { modes, type ModeId } from '../lib/modes';
  import { modeConfig, settings } from '../lib/settings.svelte';

  let { id }: { id: ModeId } = $props();

  // The page is created anew for every mode, so these never change.
  // svelte-ignore state_referenced_locally
  const mode = modes[id];
  // svelte-ignore state_referenced_locally
  let config = $state(modeConfig(id));
</script>

<SetupPage
  game={id}
  minPlayers={mode.group === 'practice' ? 0 : (mode.minPlayers ?? 2)}
  onstart={(players) => {
    settings.modes[id] = $state.snapshot(config);
    match.startMode(id, config, players);
  }}
>
  {#snippet children(players)}
    {#each mode.options as option (option.key)}
      {#if option.type === 'switch'}
        <Switch
          label={option.label}
          about={option.about}
          bind:value={() => config[option.key] as boolean, (value) => (config[option.key] = value)}
        />
      {:else}
        <Choice
          label={option.label}
          options={option.options}
          custom={option.custom}
          bind:value={() => config[option.key] as string | number, (value) => (config[option.key] = value)}
        />
      {/if}
    {/each}
    {#if mode.Setup}<mode.Setup bind:config {players} />{/if}
  {/snippet}
</SetupPage>
