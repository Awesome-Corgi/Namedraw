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
    {#if route.name === 'home'}
      <a class="btn btn-ghost header-cta" href="#create">Create a drawing</a>
    {:else}
      <a class="header-link" href="/">New here? Start a drawing</a>
    {/if}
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
    <span>Namedraw · a quieter kind of Christmas drawing</span>
    <span>Made with forest green, burgundy and a little gold.</span>
  </footer>
</div>

<style>
  .app-layer {
    position: relative;
    z-index: 1;
  }

  .header-cta {
    padding: 10px 18px;
    font-size: 0.82rem;
  }

  .header-link {
    font-size: 0.8rem;
    color: rgba(248, 241, 225, 0.55);
    text-decoration: none;
    border-bottom: 1px solid rgba(248, 241, 225, 0.18);
    padding-bottom: 2px;
    transition: color 0.2s var(--ease);
  }

  .header-link:hover {
    color: var(--gold-light);
  }

  @media (max-width: 560px) {
    .header-cta {
      display: none;
    }
  }
</style>
