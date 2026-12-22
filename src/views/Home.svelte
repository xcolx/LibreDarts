<script lang="ts">
  import Dialog from '../components/Dialog.svelte';
  import GameCard from '../components/GameCard.svelte';
  import Icon from '../components/Icon.svelte';
  import Mark from '../components/Mark.svelte';
  import { t } from '../lib/i18n';
  import { match } from '../lib/match.svelte';
  import { modeIds, modes, type GameId } from '../lib/modes';
  import { href } from '../lib/router.svelte';

  const inGroup = (group: 'practice' | 'party') => modeIds.filter((id) => modes[id].group === group);
  const sections: { title: string; games: GameId[] }[] = [
    { title: t.home.classic, games: ['x01'] },
    { title: t.home.practice, games: inGroup('practice') },
    { title: t.home.party, games: inGroup('party') },
  ];

  /** Such as "501 · Anna, Tim" or, for a practice mode, just "Bob's 27". */
  const unfinished = $derived.by(() => {
    if (!match.current || !match.isUnfinished) return '';
    const { game, config, players } = match.current;
    const title = game === 'x01' ? String(config.start) : t.modes[game].name;
    if (game !== 'x01' && modes[game].group === 'practice') return title;
    return `${title} · ${players.map((player) => player.name).join(', ')}`;
  });

  let discarding = $state(false);
</script>

<div class="home">
  <section class="intro">
    <h1>{t.tagline}</h1>
    <p>{t.intro}</p>
  </section>

  <div class="art"><Mark /></div>

  {#if unfinished}
    <div class="unfinished">
      <a href={href('play')}>
        <strong>{t.home.resume}</strong>
        <span>{unfinished}</span>
      </a>
      <button aria-label={t.home.discard} title={t.home.discard} onclick={() => (discarding = true)}>
        <Icon name="close" />
      </button>
    </div>
  {/if}
</div>

{#each sections as section (section.title)}
  <section class="games">
    <h2>{section.title}</h2>
    <div class="cards">
      {#each section.games as game (game)}<GameCard {game} />{/each}
    </div>
  </section>
{/each}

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
    gap: 28px;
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
    margin-top: 36px;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 12px;
    margin-top: 12px;
  }

  .unfinished {
    position: relative;
  }

  .unfinished a {
    display: grid;
    gap: 4px;
    padding: 18px 60px 18px 18px;
    border-radius: 14px;
    background: var(--accent);
    color: var(--on-accent);
    text-decoration: none;
  }

  .unfinished a:hover {
    filter: brightness(0.94);
  }

  .unfinished strong {
    font: 700 1.875rem/1 var(--font-display);
  }

  .unfinished span {
    overflow-wrap: anywhere;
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

  @media (min-width: 760px) {
    .home {
      grid-template-columns: 1fr auto;
      gap: 28px 64px;
      align-items: center;
    }

    .art {
      display: block;
      width: 260px;
    }

    .unfinished {
      grid-column: 1 / -1;
    }
  }
</style>
