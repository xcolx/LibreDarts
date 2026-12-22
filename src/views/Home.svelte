<script lang="ts">
  import Dialog from '../components/Dialog.svelte';
  import Icon from '../components/Icon.svelte';
  import Mark from '../components/Mark.svelte';
  import { t } from '../lib/i18n';
  import { match } from '../lib/match.svelte';
  import { href } from '../lib/router.svelte';

  let discarding = $state(false);
</script>

<div class="home">
  <section class="intro">
    <h1>{t.tagline}</h1>
    <p>{t.intro}</p>
  </section>

  <div class="art"><Mark /></div>

  <section class="games">
    {#if match.isUnfinished && match.current}
      <div class="unfinished">
        <a class="game resume" href={href('play')}>
          <strong>{t.home.resume}</strong>
          <span>{match.current.config.start} · {match.current.players.map((player) => player.name).join(', ')}</span>
        </a>
        <button aria-label={t.home.discard} title={t.home.discard} onclick={() => (discarding = true)}>
          <Icon name="close" />
        </button>
      </div>
    {/if}
    <h2 class="sr-only">{t.home.games}</h2>
    <a class="game" href={href('x01')}>
      <strong>{t.home.x01}</strong>
      <span>{t.home.x01About}</span>
    </a>
  </section>
</div>

{#if discarding}
  <Dialog title={t.home.discardTitle} text={t.home.discardText} onclose={() => (discarding = false)}>
    <button class="button" onclick={() => (discarding = false)}>{t.common.cancel}</button>
    <button
      class="button primary"
      onclick={() => {
        match.discard();
        discarding = false;
      }}>{t.home.discard}</button
    >
  </Dialog>
{/if}

<style>
  .home {
    display: grid;
    gap: 32px;
  }

  h1 {
    font-size: clamp(3rem, 9vw, 5.5rem);
    line-height: 0.95;
  }

  .intro p {
    max-width: 34ch;
    margin-top: 16px;
    color: var(--muted);
    font-size: 1.1875rem;
  }

  .art {
    display: none;
  }

  .games {
    display: grid;
    gap: 12px;
  }

  .game {
    display: grid;
    gap: 4px;
    padding: 20px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--surface);
    text-decoration: none;
  }

  .game:hover {
    border-color: var(--muted);
  }

  .game strong {
    font: 700 2rem/1 var(--font-display);
  }

  .game span {
    color: var(--muted);
  }

  .unfinished {
    position: relative;
  }

  .unfinished button {
    position: absolute;
    top: 8px;
    right: 8px;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius);
    color: var(--on-accent);
  }

  .unfinished button:hover {
    background: rgb(0 0 0 / 0.15);
  }

  .unfinished button:focus-visible {
    outline-color: currentColor;
    outline-offset: -4px;
  }

  .resume {
    padding-right: 60px;
    border-color: var(--accent);
    background: var(--accent);
    color: var(--on-accent);
  }

  .resume:hover {
    border-color: var(--accent);
    filter: brightness(0.94);
  }

  .resume span {
    color: inherit;
    overflow-wrap: anywhere;
  }

  @media (min-width: 760px) {
    .home {
      grid-template-columns: 1fr 1fr;
      gap: 40px 64px;
      align-items: center;
      padding-top: 24px;
    }

    .art {
      display: block;
      grid-column: 2;
      grid-row: 1 / span 2;
      max-width: 460px;
      width: 100%;
      justify-self: end;
    }

    .games {
      align-self: start;
    }
  }
</style>
