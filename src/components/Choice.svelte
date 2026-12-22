<script lang="ts" generics="T extends string | number">
  import { t } from '../lib/i18n';
  import Stepper from './Stepper.svelte';

  interface Props {
    label: string;
    options: { value: T; label: string }[];
    value: T;
    /** Also allows any other number in this range. */
    custom?: { min: number; max: number };
  }

  let { label, options, custom, value = $bindable() }: Props = $props();
  const name = $props.id();

  // Only the value at the start matters, afterwards the user decides.
  // svelte-ignore state_referenced_locally
  let isCustom = $state(!options.some((option) => option.value === value));
</script>

<fieldset>
  <legend>{label}</legend>
  <div class="options">
    {#each options as option (option.value)}
      <label>
        <input
          class="sr-only"
          type="radio"
          {name}
          checked={!isCustom && value === option.value}
          onchange={() => {
            isCustom = false;
            value = option.value;
          }}
        />
        <span>{option.label}</span>
      </label>
    {/each}
    {#if custom}
      <label>
        <input class="sr-only" type="radio" {name} checked={isCustom} onchange={() => (isCustom = true)} />
        <span>{t.setup.custom}</span>
      </label>
    {/if}
  </div>
  {#if custom && isCustom}
    <div class="custom">
      <Stepper
        label={t.setup.custom}
        min={custom.min}
        max={custom.max}
        bind:value={() => value as number, (number) => (value = number as T)}
      />
    </div>
  {/if}
</fieldset>

<style>
  legend {
    padding: 0;
    margin-bottom: 10px;
    font: 600 1rem/1.3 var(--font-body);
  }

  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .custom {
    margin-top: 16px;
  }

  label {
    position: relative;
    cursor: pointer;
  }

  label > span {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 60px;
    min-height: 48px;
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  label:hover span {
    border-color: var(--muted);
  }

  input:checked + span {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--bg);
  }

  input:focus-visible + span {
    outline: 3px solid var(--green);
    outline-offset: 2px;
  }
</style>
