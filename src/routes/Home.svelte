<script lang="ts">
  import { api, ApiError } from '../lib/api';

  let { oncreated }: { oncreated: () => void | Promise<void> } = $props();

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
      error = 'Give the exchange a name.';
      return;
    }
    busy = true;
    error = '';
    try {
      await api.createEvent(trimmed, details.trim(), names.trim());
      await oncreated();
    } catch (caught) {
      error = caught instanceof ApiError ? caught.message : 'The exchange could not be made. Try again.';
      busy = false;
    }
  }
</script>

<div class="shell shell--narrow start">
  <div class="panel panel-stitch start-panel">
    <p class="section-label">Start here</p>
    <h1 class="panel-title">Set up the Secret Santa</h1>
    <p class="panel-intro">
      Add everyone once, then share one link. Each person picks their own name and sees only who
      they are buying for.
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
        <label class="label" for="drawing-details">A line for everyone <span class="optional">optional</span></label>
        <input
          id="drawing-details"
          class="input"
          type="text"
          bind:value={details}
          maxlength="140"
          placeholder="Gifts around $50 · Christmas Day"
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
          One name per line or comma-separated.{#if nameCount > 0} {nameCount} ready.{/if}
          You can change them afterwards.
        </p>
      </div>

      <button class="btn btn-primary start-submit" type="submit" disabled={busy}>
        {#if busy}
          <span class="spinner"></span>
          Setting up…
        {:else}
          Set up the draw
        {/if}
      </button>
    </form>

    {#if error}
      <p class="alert start-error" role="alert">{error}</p>
    {/if}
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
</style>
