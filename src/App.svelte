<script lang="ts">
  import Brand from './components/Brand.svelte';
  import Snowfall from './components/Snowfall.svelte';
  import { router, startRouter } from './lib/router.svelte';
  import Landing from './routes/Landing.svelte';
  import NotFound from './routes/NotFound.svelte';
  import Organizer from './routes/Organizer.svelte';
  import Participant from './routes/Participant.svelte';

  startRouter();
  const route = $derived(router.route);
</script>

<Snowfall />

<div class="app-layer">
  <header class="shell site-header">
    <Brand />
  </header>

  <main>
    {#key route.name}
      <div class="route-fade">
        {#if route.name === 'landing'}
          <Landing />
        {:else if route.name === 'organizer'}
          <Organizer />
        {:else if route.name === 'receiver'}
          <Participant />
        {:else}
          <NotFound />
        {/if}
      </div>
    {/key}
  </main>

  <footer class="shell site-footer">
    <span>Namedraw · a Christmas name draw</span>
  </footer>
</div>

<style>
  .app-layer {
    position: relative;
    z-index: 1;
  }
</style>
