<script lang="ts">
  import { t } from '../lib/i18n';
  import { href, type Route } from '../lib/router.svelte';
  import Icon from './Icon.svelte';

  let { to = 'home' }: { to?: Route } = $props();
</script>

<a href={href(to)}><Icon name="back" size={20} />{t.nav.back}</a>

<style>
  a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    margin: 0 0 8px -4px;
    padding-right: 12px;
    color: var(--muted);
    font-weight: 600;
    text-decoration: none;
  }

  a:hover {
    color: var(--ink);
  }
</style>
