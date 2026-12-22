<script lang="ts">
  import { t } from '../lib/i18n';
  import type { GameId } from '../lib/modes';
  import { href } from '../lib/router.svelte';
  import InfoButton from './InfoButton.svelte';

  let { game }: { game: GameId } = $props();
</script>

<div class="card">
  <a href={href(game)}>
    <strong>{t.modes[game].name}</strong>
    <span>{t.modes[game].about}</span>
  </a>
  <div class="info"><InfoButton {game} /></div>
</div>

<style>
  .card {
    position: relative;
  }

  a {
    display: grid;
    align-content: start;
    gap: 6px;
    height: 100%;
    padding: 16px 56px 18px 18px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--surface);
    text-decoration: none;
  }

  a:hover {
    border-color: var(--muted);
  }

  strong {
    font: 700 1.625rem/1 var(--font-display);
  }

  a span {
    color: var(--muted);
    font-size: 0.9375rem;
    line-height: 1.4;
  }

  .info {
    position: absolute;
    top: 6px;
    right: 6px;
  }
</style>
