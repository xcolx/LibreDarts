<script lang="ts">
  import { t } from '../lib/i18n';

  let { label, value = $bindable(), min = 1, max = 15 }: { label: string; value: number; min?: number; max?: number } = $props();
  const id = $props.id();
</script>

<div role="group" aria-labelledby={id}>
  <span class="label" {id}>{label}</span>
  <div class="control">
    <button aria-label={t.common.less} disabled={value <= min} onclick={() => value--}>−</button>
    <output>{value}</output>
    <button aria-label={t.common.more} disabled={value >= max} onclick={() => value++}>+</button>
  </div>
</div>

<style>
  .label {
    display: block;
    margin-bottom: 10px;
    font-weight: 600;
    line-height: 1.3;
  }

  .control {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
  }

  button {
    width: 48px;
    height: 48px;
    font-size: 1.5rem;
    line-height: 1;
  }

  button:disabled {
    color: var(--line);
    cursor: default;
  }

  output {
    min-width: 36px;
    text-align: center;
    font: 700 1.5rem/1 var(--font-display);
  }
</style>
