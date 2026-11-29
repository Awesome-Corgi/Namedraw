<script lang="ts">
  import GiftReveal from '../components/GiftReveal.svelte';
  import { api, ApiError } from '../lib/api';
  import type { EventView } from '../../shared/types';

  let loading = $state(true);
  let view = $state<EventView | null>(null);
  let error = $state('');
  let missing = $state(false);
  let claimError = $state('');
  let confirmId = $state<string | null>(null);
  let claiming = $state(false);

  const statusLabel: Record<EventView['status'], string> = {
    open: 'Names not drawn',
    drawn: 'Names drawn',
    closed: 'Closed'
  };

  async function refresh() {
    try {
      view = await api.getActiveEvent();
      missing = false;
      error = '';
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'no_event') {
        missing = true;
        error = '';
      } else {
        error = caught instanceof ApiError ? caught.message : 'The exchange could not be loaded.';
      }
    } finally {
      loading = false;
    }
  }

  async function claim(participantId: string) {
    if (!view || claiming) return;
    claiming = true;
    claimError = '';
    try {
      await api.claim(view.slug, participantId);
      confirmId = null;
      await refresh();
    } catch (caught) {
      claimError = caught instanceof ApiError ? caught.message : 'That name could not be taken.';
      confirmId = null;
      await refresh();
    } finally {
      claiming = false;
    }
  }

  $effect(() => {
    void refresh();
  });

  const pendingName = $derived(
    view?.participants.find((participant) => participant.id === confirmId)?.name ?? ''
  );
  const claimedCount = $derived(view?.participants.filter((participant) => participant.claimed).length ?? 0);
</script>

<div class="shell shell--narrow participant">
  {#if loading}
    <div class="panel loading-panel">
      <span class="spinner"></span>
      <p>Opening the invitation…</p>
    </div>
  {:else if missing}
    <div class="panel">
      <p class="section-label">Not yet</p>
      <h1 class="panel-title">Nothing to pick yet</h1>
      <p class="panel-intro">
        The exchange hasn't been set up. Ask whoever is organizing it for the link.
      </p>
      <div class="btn-row panel-actions">
        <button class="btn btn-quiet" type="button" onclick={refresh}>Check again</button>
      </div>
    </div>
  {:else if error && !view}
    <div class="panel">
      <p class="section-label">Something went wrong</p>
      <h1 class="panel-title">The exchange couldn't be opened</h1>
      <p class="panel-intro">{error}</p>
      <div class="btn-row panel-actions">
        <button class="btn btn-primary" type="button" onclick={refresh}>Try again</button>
      </div>
    </div>
  {:else if view}
    <div class="panel panel-stitch event-panel">
      <div class="event-head">
        <div class="event-heading">
          <p class="section-label">You're invited</p>
          <h1 class="event-title">{view.title}</h1>
          {#if view.details}
            <p class="event-details">{view.details}</p>
          {/if}
        </div>
        <span class="status status--{view.status}">{statusLabel[view.status]}</span>
      </div>
      <p class="event-meta">
        {view.participantCount}
        {view.participantCount === 1 ? 'person' : 'people'} · {claimedCount} joined
      </p>
    </div>

    {#if view.me}
      {#if view.me.result}
        <div class="panel reveal-panel">
          <p class="section-label">Your person</p>
          <GiftReveal recipient={view.me.result} giverName={view.me.name} />
          {#if view.status === 'closed'}
            <p class="hint reveal-closed">The exchange is closed. Your gift is still yours.</p>
          {/if}
        </div>
      {:else if view.status === 'open'}
        <div class="panel waiting-panel">
          <div class="waiting-gift" aria-hidden="true">
            <svg viewBox="0 0 80 80">
              <rect x="14" y="30" width="52" height="38" rx="4" fill="#17402F" />
              <rect x="10" y="22" width="60" height="12" rx="3" fill="#1F5340" />
              <rect x="36" y="22" width="8" height="46" fill="#C7A05B" />
              <rect x="14" y="44" width="52" height="7" fill="#C7A05B" opacity="0.9" />
              <path
                d="M40 23c-7-11-18-13-21-7-3 6 7 9 21 9 14 0 24-3 21-9-3-6-14-4-21 7Z"
                fill="#E4C88F"
              />
              <circle cx="40" cy="23" r="4" fill="#F8F1E1" />
            </svg>
          </div>
          <h2 class="panel-title">You're in, {view.me.name}</h2>
          <p class="panel-intro">
            The names haven't been drawn yet. Open this same link again after the draw to see who
            you have.
          </p>
        </div>
      {:else if view.status === 'closed'}
        <div class="panel">
          <p class="section-label">Closed</p>
          <h2 class="panel-title">The exchange is closed</h2>
          <p class="panel-intro">
            Ask the organizer to reopen it if you still need your name.
          </p>
        </div>
      {:else}
        <div class="panel waiting-panel">
          <p class="section-label">One moment</p>
          <h2 class="panel-title">Not quite ready</h2>
          <p class="panel-intro">Refresh this page in a moment.</p>
        </div>
      {/if}
    {:else if view.status === 'closed'}
      <div class="panel">
        <p class="section-label">Closed</p>
        <h2 class="panel-title">The exchange is closed</h2>
        <p class="panel-intro">
          Names can't be picked now. Ask the organizer to reopen it if you still need to join.
        </p>
      </div>
    {:else}
      <div class="panel picker-panel">
        <p class="section-label">Pick your name</p>
        <h2 class="panel-title">Which one is you?</h2>
        <p class="panel-intro">
          Tap your name. This browser remembers it, so you can come back to this page to see who
          you are buying for.
        </p>

        {#if claimError}
          <p class="alert picker-alert" role="alert">{claimError}</p>
        {/if}

        <div class="name-grid">
          {#each view.participants as participant (participant.id)}
            <button
              type="button"
              class="name-chip"
              class:claimed={participant.claimed}
              disabled={participant.claimed || claiming}
              onclick={() => {
                confirmId = participant.id;
                claimError = '';
              }}
            >
              <span class="name-text">{participant.name}</span>
              {#if participant.claimed}
                <span class="chip-flag">Taken</span>
              {/if}
            </button>
          {/each}
        </div>

        {#if view.participants.length === 0}
          <p class="empty">No names on the list yet. Check back in a moment.</p>
        {:else if claimedCount === view.participants.length}
          <p class="empty claimed-note">
            Every name has been picked. If yours was taken by mistake, ask the organizer to release
            it.
          </p>
        {/if}

        {#if confirmId}
          <div class="confirm-bar">
            <p>
              Claim <strong>{pendingName}</strong> as you? Only this browser can open your gift.
            </p>
            <div class="btn-row">
              <button
                class="btn btn-primary btn-sm"
                type="button"
                disabled={claiming}
                onclick={() => claim(confirmId!)}
              >
                {claiming ? 'Saving…' : "Yes, that's me"}
              </button>
              <button
                class="btn btn-quiet"
                type="button"
                disabled={claiming}
                onclick={() => (confirmId = null)}
              >
                Not me
              </button>
            </div>
          </div>
        {/if}
      </div>
    {/if}
  {/if}
</div>

<style>
  .participant {
    padding-top: clamp(20px, 4vw, 44px);
  }

  .loading-panel {
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--ink-soft);
    font-size: 0.9rem;
  }

  .event-panel {
    margin-bottom: 20px;
  }

  .event-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .event-title {
    font-size: clamp(2rem, 5vw, 2.8rem);
    color: var(--forest-900);
    margin-top: 6px;
    overflow-wrap: anywhere;
  }

  .event-heading {
    min-width: 0;
  }

  .event-details {
    margin-top: 10px;
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.02rem;
    color: var(--gold-deep);
    max-width: 46ch;
  }

  .claimed-note {
    margin-top: 14px;
  }

  .event-meta {
    margin-top: 10px;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--gold-deep);
  }

  .panel-actions {
    margin-top: 20px;
  }

  .reveal-panel {
    text-align: center;
  }

  .reveal-panel > .section-label {
    justify-content: center;
  }

  .reveal-panel > .section-label::after {
    display: none;
  }

  .reveal-closed {
    margin-top: 10px;
  }

  .waiting-panel {
    text-align: center;
  }

  .waiting-gift {
    width: 92px;
    margin: 6px auto 14px;
    opacity: 0.9;
    filter: drop-shadow(0 12px 16px rgba(0, 0, 0, 0.18));
  }

  .waiting-gift svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .waiting-panel .panel-intro {
    margin-inline: auto;
  }

  .picker-alert {
    margin-top: 14px;
  }

  .name-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(148px, 1fr));
    gap: 9px;
    margin-top: 20px;
  }

  .name-chip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 13px 15px;
    border-radius: 13px;
    border: 1px solid rgba(29, 42, 36, 0.16);
    background: #fffdf6;
    color: var(--forest-900);
    font-family: inherit;
    font-size: 0.94rem;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.2s var(--ease),
      transform 0.2s var(--ease),
      box-shadow 0.2s var(--ease),
      background-color 0.2s var(--ease);
  }

  .name-chip:hover:not(:disabled) {
    border-color: var(--gold-deep);
    background: #fff;
    transform: translateY(-1px);
    box-shadow: 0 10px 18px -14px rgba(0, 0, 0, 0.6);
  }

  .name-chip:focus-visible {
    outline: 2px solid var(--gold-deep);
    outline-offset: 2px;
  }

  .name-chip:disabled,
  .name-chip.claimed {
    cursor: not-allowed;
    background: rgba(29, 42, 36, 0.035);
    color: rgba(29, 42, 36, 0.42);
    border-color: rgba(29, 42, 36, 0.1);
  }

  .name-text {
    overflow-wrap: anywhere;
  }

  .chip-flag {
    font-size: 0.6rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--gold-deep);
    white-space: nowrap;
  }

  .confirm-bar {
    margin-top: 18px;
    padding: 16px 18px;
    border-radius: 14px;
    border: 1px solid rgba(199, 160, 91, 0.42);
    background: rgba(199, 160, 91, 0.1);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .confirm-bar p {
    font-size: 0.9rem;
    color: var(--ink);
  }

  .confirm-bar strong {
    color: var(--forest-900);
  }
</style>
