<script lang="ts">
  import Brand from './components/Brand.svelte';
  import Snowfall from './components/Snowfall.svelte';
  import { router, startRouter } from './lib/router.svelte';
  import Home from './routes/Home.svelte';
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
    {#key route}
      <div class="route-fade">
        {#if route.name === 'home'}
          <Home />
        {:else if route.name === 'event'}
          <Participant slug={route.slug} />
        {:else if route.name === 'organizer'}
          <Organizer slug={route.slug} />
        {:else}
          <NotFound />
        {/if}
      </div>
    {/key}
  </main>

  <footer class="shell site-footer">
    <span>Namedraw · one link, one private name each</span>
  </footer>
</div>

<style>
  .app-layer {
    position: relative;
    z-index: 1;
  }

</style>
