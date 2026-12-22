<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../lib/i18n';
  import { AUTHOR, SOURCE_URL } from '../lib/links';
  import { href } from '../lib/router.svelte';
  import Mark from './Mark.svelte';

  let { children }: { children: Snippet } = $props();
</script>

<div class="page">
  <header>
    <a class="logo" href={href('home')}>
      <span class="mark"><Mark /></span>
      LibreDarts
    </a>
    <a class="nav" href={href('players')}>{t.nav.players}</a>
  </header>

  <main>{@render children()}</main>

  <footer>
    <span>{t.footer.createdBy} <a href={AUTHOR.url}>{AUTHOR.name}</a></span>
    <a href={SOURCE_URL}>{t.footer.source}</a>
    <a href={href('privacy')}>{t.footer.privacy}</a>
  </footer>
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    max-width: 1080px;
    margin: 0 auto;
    padding: env(safe-area-inset-top) max(20px, env(safe-area-inset-right)) env(safe-area-inset-bottom)
      max(20px, env(safe-area-inset-left));
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 72px;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font: 700 1.625rem/1 var(--font-display);
    text-decoration: none;
  }

  .mark {
    width: 36px;
    height: 36px;
  }

  .nav {
    padding: 12px 0;
    font-weight: 600;
    text-underline-offset: 4px;
  }

  main {
    flex: 1;
    padding: 16px 0 56px;
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 24px;
    padding: 20px 0;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 0.9375rem;
  }

  footer a {
    text-underline-offset: 3px;
  }

  footer a:hover {
    color: var(--ink);
  }
</style>
