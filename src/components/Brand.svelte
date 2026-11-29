<script lang="ts">
  import { navigate } from '../lib/router.svelte';
</script>

<a
  class="brand"
  href="/"
  onclick={(event) => {
    event.preventDefault();
    navigate('/');
  }}
  aria-label="Namedraw home"
>
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="19" fill="none" stroke="#C7A05B" stroke-opacity="0.35" />
    <path
      d="M20 18.4c-3.2-4.6-8.6-5.4-10.9-2.7-2.5 3-1.1 7.7 3.7 9.8-4.8 2.1-6.2 6.8-3.7 9.8"
      fill="none"
      stroke="#E4C88F"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.9"
    />
    <path
      d="M20 18.4c3.2-4.6 8.6-5.4 10.9-2.7 2.5 3 1.1 7.7-3.7 9.8 4.8 2.1 6.2 6.8 3.7 9.8"
      fill="none"
      stroke="#E4C88F"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.9"
    />
    <path
      d="M20 17.2 26.4 8l-1.9 9.2L20 17.2Z"
      fill="#C7A05B"
      opacity="0.75"
    />
    <path d="M20 17.2 13.6 8l1.9 9.2 4.5 0Z" fill="#C7A05B" opacity="0.55" />
    <circle cx="20" cy="18.6" r="3.4" fill="#F8F1E1" />
  </svg>
  <span>
    Namedraw
    <span class="brand-sub">Christmas drawing</span>
  </span>
</a>

<style>
  .brand span span {
    line-height: 1.1;
  }
</style>
