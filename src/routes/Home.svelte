<script lang="ts">
  import { api, ApiError } from '../lib/api';
  import { navigate } from '../lib/router.svelte';
  import { saveOrganizerKey } from '../lib/storage';

  let title = $state('');
  let details = $state('');
  let names = $state('');
  let busy = $state(false);
  let error = $state('');

  const nameCount = $derived(
    names
      .split(/[\n\r,;]+/)
      .map((entry) => entry.trim())
      .filter(Boolean).length
  );

  async function create(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      error = 'Give your exchange a name of at least two characters.';
      return;
    }
    busy = true;
    error = '';
    try {
      const result = await api.createEvent(trimmed, details.trim(), names.trim());
      saveOrganizerKey(result.slug, result.organizerToken);
      navigate(`/o/${result.slug}`);
    } catch (caught) {
      error =
        caught instanceof ApiError ? caught.message : 'The list could not be created. Please try again.';
      busy = false;
    }
  }
</script>

<div class="shell shell--narrow start">
  <div class="panel panel-stitch start-panel">
    <p class="section-label">New exchange</p>
    <h1 class="panel-title">Set up your Secret Santa</h1>
    <p class="panel-intro">
      Name it, add your people, and draw. Everyone gets one link, picks their own name, and sees
      only the gift that is theirs.
    </p>

    <form onsubmit={create} class="start-form">
      <div class="field">
        <label class="label" for="drawing-title">Exchange name</label>
        <input
          id="drawing-title"
          class="input"
          type="text"
          bind:value={title}
          maxlength="80"
          placeholder="HI-CA Secret Santa 2026"
          autocomplete="off"
          required
        />
      </div>

      <div class="field">
        <label class="label" for="drawing-details">Details <span class="optional">optional</span></label>
        <input
          id="drawing-details"
          class="input"
          type="text"
          bind:value={details}
          maxlength="140"
          placeholder="Gifts around $50 · Friday 25 December · Re-gifts welcome"
          autocomplete="off"
        />
      </div>

      <div class="field">
        <label class="label" for="drawing-names">
          Who's in? <span class="optional">optional</span>
        </label>
        <textarea
          id="drawing-names"
          class="textarea names-area"
          bind:value={names}
          placeholder={'Ratna\nAlerk\nCallie\nDennis\nDev\nDharini\nDoug\nKatie\nKiran'}
          spellcheck="false"
        ></textarea>
        <p class="hint">
          One name per line or comma-separated.{#if nameCount > 0} {nameCount} ready to add.{/if}
          You can add or edit names on the next screen.
        </p>
      </div>

      <button class="btn btn-primary start-submit" type="submit" disabled={busy}>
        {#if busy}
          <span class="spinner"></span>
          Wrapping…
        {:else}
          Create the exchange
        {/if}
      </button>
    </form>

    {#if error}
      <p class="alert start-error" role="alert">{error}</p>
    {/if}

    <p class="hint start-hint">
      You will get a receiving link to send to everyone, plus an organizer link for yourself.
    </p>
  </div>
</div>

<style>
  .start {
    padding-top: clamp(22px, 5vw, 56px);
    padding-bottom: clamp(20px, 4vw, 40px);
  }

  .start-panel {
    max-width: 36rem;
    margin-inline: auto;
  }

  .start-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-top: 22px;
  }

  .optional {
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: none;
    color: rgba(83, 100, 90, 0.7);
  }

  .names-area {
    min-height: 156px;
    font-size: 0.92rem;
    line-height: 1.7;
  }

  .start-submit {
    width: 100%;
    padding-block: 15px;
    margin-top: 2px;
  }

  .start-error {
    margin-top: 14px;
  }

  .start-hint {
    margin-top: 16px;
  }
</style>
