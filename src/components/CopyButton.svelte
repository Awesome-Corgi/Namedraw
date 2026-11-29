<script lang="ts">
  import { onDestroy } from 'svelte';
  import { copyText } from '../lib/clipboard';

  let {
    value,
    label = 'Copy link',
    copiedLabel = 'Copied',
    variant = 'btn-quiet'
  }: {
    value: string;
    label?: string;
    copiedLabel?: string;
    variant?: string;
  } = $props();

  let status = $state<'idle' | 'copied' | 'failed'>('idle');
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function handleClick() {
    const ok = await copyText(value);
    status = ok ? 'copied' : 'failed';
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => (status = 'idle'), 2200);
  }

  onDestroy(() => {
    if (timer) clearTimeout(timer);
  });
</script>

<button type="button" class="btn {variant}" onclick={handleClick} aria-live="polite">
  {#if status === 'copied'}
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10.5 8.2 15 16 5.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    {copiedLabel}
  {:else if status === 'failed'}
    Select &amp; copy
  {:else}
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="7" y="7" width="9.5" height="9.5" rx="2" stroke="currentColor" stroke-width="1.5" />
      <path d="M12.5 7V5.4A2.4 2.4 0 0 0 10.1 3H5.4A2.4 2.4 0 0 0 3 5.4v4.7A2.4 2.4 0 0 0 5.4 12.5H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </svg>
    {label}
  {/if}
</button>
