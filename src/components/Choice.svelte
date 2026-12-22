<script lang="ts" generics="T extends string | number">
  interface Props {
    label: string;
    options: { value: T; label: string }[];
    value: T;
  }

  let { label, options, value = $bindable() }: Props = $props();
  const name = $props.id();
</script>

<fieldset>
  <legend>{label}</legend>
  <div class="options">
    {#each options as option (option.value)}
      <label>
        <input class="sr-only" type="radio" {name} value={option.value} bind:group={value} />
        <span>{option.label}</span>
      </label>
    {/each}
  </div>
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

  label {
    position: relative;
    cursor: pointer;
  }

  span {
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
