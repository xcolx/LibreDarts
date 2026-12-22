<script lang="ts">
  let { label, about, value = $bindable() }: { label: string; about: string; value: boolean } = $props();
  const id = $props.id();
</script>

<label>
  <span class="text">
    <strong>{label}</strong>
    <span id="{id}-about">{about}</span>
  </span>
  <input class="sr-only" type="checkbox" role="switch" bind:checked={value} aria-describedby="{id}-about" />
  <span class="track"></span>
</label>

<style>
  label {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    cursor: pointer;
  }

  .text {
    color: var(--muted);
    font-size: 0.9375rem;
    line-height: 1.4;
  }

  strong {
    display: block;
    color: var(--ink);
    font-size: 1.0625rem;
    font-weight: 600;
  }

  .track {
    flex: none;
    width: 52px;
    height: 32px;
    padding: 4px;
    border-radius: 16px;
    background: var(--muted);
  }

  .track::before {
    content: '';
    display: block;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--surface);
    transition: translate 0.15s;
  }

  input:checked + .track {
    background: var(--ink);
  }

  input:checked + .track::before {
    translate: 20px;
  }

  input:focus-visible + .track {
    outline: 3px solid var(--green);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .track::before {
      transition: none;
    }
  }
</style>
