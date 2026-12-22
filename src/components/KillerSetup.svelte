<script lang="ts">
  import { untrack } from 'svelte';
  import { t } from '../lib/i18n';
  import { fillNumbers, NUMBERS, type KillerConfig } from '../lib/modes/killer';
  import type { Player } from '../lib/players.svelte';

  let { config = $bindable(), players }: { config: KillerConfig; players: Player[] } = $props();

  /** Lets players keep their number when others join, leave or change places. */
  const remembered = new Map(untrack(() => players.map(({ id }, index) => [id, config.numbers[index]])));

  function assign(numbers: number[]) {
    players.forEach(({ id }, index) => remembered.set(id, numbers[index]));
    config.numbers = numbers;
  }

  $effect.pre(() => {
    const numbers = players.map(({ id }) => remembered.get(id));
    untrack(() => assign(fillNumbers(numbers, numbers.length)));
  });

  /** Swaps with the player who already has the number. */
  function choose(index: number, number: number) {
    const numbers = [...config.numbers];
    const taken = numbers.indexOf(number);
    if (taken >= 0) numbers[taken] = numbers[index]!;
    numbers[index] = number;
    assign(numbers);
  }
</script>

{#if config.assignment === 'manual' && players.length}
  <ul>
    {#each players as player, index (player.id)}
      <li>
        <label for="number-{player.id}">{t.modes.killer.numberOf(player.name)}</label>
        <select
          id="number-{player.id}"
          bind:value={() => config.numbers[index], (number) => number && choose(index, number)}
        >
          {#each NUMBERS as number (number)}<option value={number}>{number}</option>{/each}
        </select>
      </li>
    {/each}
  </ul>
{/if}

<style>
  ul {
    display: grid;
    gap: 8px;
  }

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  label {
    min-width: 0;
    overflow-wrap: anywhere;
    line-height: 1.3;
  }

  select {
    flex: none;
    width: 88px;
    min-height: 48px;
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--ink);
    font: 600 1.0625rem/1 var(--font-body);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  select:hover {
    border-color: var(--muted);
  }
</style>
