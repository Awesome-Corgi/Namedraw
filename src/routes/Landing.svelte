<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError } from '../lib/api';
  import type { EventView } from '../../shared/types';

  let event = $state<EventView | null>(null);
  let checked = $state(false);

  const statusLabel: Record<EventView['status'], string> = {
    open: 'Names not drawn',
    drawn: 'Names drawn',
    closed: 'Closed'
  };

  const claimedCount = $derived(
    event?.participants.filter((participant) => participant.claimed).length ?? 0
  );

  onMount(async () => {
    try {
      event = await api.getActiveEvent();
    } catch (caught) {
      // No exchange running is the normal state for a visitor; stay quiet.
      if (!(caught instanceof ApiError && caught.code === 'no_event')) event = null;
    } finally {
      checked = true;
    }
  });
</script>

<div class="shell landing">
  <section class="hero">
    <h1>Secret Santa, sorted in one link.</h1>
    <p class="lede">
      Everyone puts their name on one list and picks their own. Each person sees the single name
      they are buying for — never the whole set of pairings.
    </p>
    <div class="btn-row hero-actions">
      <a class="btn btn-primary" href="/receiver">Open the name list</a>
      <a class="btn btn-ghost" href="/how-it-works">How it works</a>
    </div>
  </section>

  {#if checked && event}
    <section class="panel live-panel" aria-labelledby="live-title">
      <div class="live-head">
        <h2 class="panel-title" id="live-title">{event.title}</h2>
        <span class="status status--{event.status}">{statusLabel[event.status]}</span>
      </div>
      {#if event.details}
        <p class="live-details">{event.details}</p>
      {/if}
      <p class="live-meta">
        {event.participantCount}
        {event.participantCount === 1 ? 'person' : 'people'} · {claimedCount} joined
      </p>
    </section>
  {/if}

  <section class="points">
    <div class="point">
      <h2>One list, one link</h2>
      <p>
        The organizer adds everyone once and shares a single address. Everyone opens the same link
        and takes their own name, so there is nothing to send out one by one.
      </p>
    </div>
    <div class="point">
      <h2>Private by default</h2>
      <p>
        The pairings stay on the server. Nobody sees the full list, including whoever set it up,
        unless they deliberately reveal it to fix a mistake.
      </p>
    </div>
    <div class="point">
      <h2>Nothing to sign up for</h2>
      <p>
        No accounts, no email addresses, no app. Your browser remembers which name you picked, so
        coming back takes you straight to your match.
      </p>
    </div>
  </section>
</div>

<style>
  .landing {
    padding-top: clamp(24px, 5vw, 60px);
  }

  .hero {
    max-width: 40rem;
  }

  .hero h1 {
    font-size: clamp(2.4rem, 6.4vw, 3.9rem);
    line-height: 1.02;
    letter-spacing: -0.018em;
    color: var(--cream);
    text-wrap: balance;
  }

  .lede {
    margin-top: 16px;
    max-width: 52ch;
    font-size: clamp(1rem, 1.5vw, 1.12rem);
    line-height: 1.6;
    color: rgba(248, 241, 225, 0.8);
  }

  .hero-actions {
    margin-top: 26px;
  }

  .live-panel {
    margin-top: clamp(34px, 5vw, 54px);
    max-width: 44rem;
  }

  .live-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
  }

  .live-details {
    margin-top: 10px;
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.02rem;
    color: var(--gold-ink);
    max-width: 46ch;
  }

  .live-meta {
    margin-top: 10px;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--gold-ink);
  }

  .points {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: clamp(22px, 3vw, 40px);
    margin-top: clamp(40px, 6vw, 66px);
    max-width: 62rem;
  }

  .point h2 {
    font-size: 1.3rem;
    color: var(--cream);
  }

  .point p {
    margin-top: 8px;
    font-size: 0.95rem;
    line-height: 1.62;
    color: rgba(248, 241, 225, 0.72);
    max-width: 42ch;
  }

  @media (max-width: 520px) {
    .hero h1 {
      font-size: clamp(2.1rem, 9vw, 2.6rem);
    }
  }
</style>
