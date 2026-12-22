<script lang="ts">
  import Layout from './components/Layout.svelte';
  import { match } from './lib/match.svelte';
  import { router } from './lib/router.svelte';
  import Home from './views/Home.svelte';
  import Players from './views/Players.svelte';
  import Privacy from './views/Privacy.svelte';
  import X01Game from './views/X01Game.svelte';
  import X01Setup from './views/X01Setup.svelte';
</script>

{#if router.route === 'play' && match.current}
  <X01Game match={match.current} />
{:else}
  <Layout>
    {#if router.route === 'players'}
      <Players />
    {:else if router.route === 'x01'}
      <X01Setup />
    {:else if router.route === 'privacy'}
      <Privacy />
    {:else}
      <Home />
    {/if}
  </Layout>
{/if}
