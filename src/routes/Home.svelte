<script lang="ts">
  import { api, ApiError } from '../lib/api';
  import { navigate } from '../lib/router.svelte';
  import { saveOrganizerKey } from '../lib/storage';

  let title = $state('');
  let busy = $state(false);
  let error = $state('');

  async function create(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      error = 'Give your drawing a title of at least two characters.';
      return;
    }
    busy = true;
    error = '';
    try {
      const result = await api.createEvent(trimmed);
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
    <p class="section-label">New drawing</p>
    <h1 class="panel-title">Build your name list</h1>
    <p class="panel-intro">
      Name the exchange to begin. On the next screen you add everyone, set any restrictions and make
      the draw — then send the receiving link to the group.
    </p>

    <form onsubmit={create} class="field-row start-form">
      <div class="field">
        <label class="label" for="drawing-title">Drawing title</label>
        <input
          id="drawing-title"
          class="input"
          type="text"
          bind:value={title}
          maxlength="80"
          placeholder="Christmas Eve 2026"
          autocomplete="off"
          required
        />
      </div>
      <button class="btn btn-primary" type="submit" disabled={busy}>
        {#if busy}
          <span class="spinner"></span>
          Wrapping…
        {:else}
          Create list
        {/if}
      </button>
    </form>

    {#if error}
      <p class="alert start-error" role="alert">{error}</p>
    {/if}

    <p class="hint start-hint">
      You get two links: this organizer page for the list and the draw, and one receiving link for
      everyone to claim their name.
    </p>
  </div>
</div>

<style>
  .start {
    padding-top: clamp(28px, 7vw, 72px);
    padding-bottom: clamp(20px, 4vw, 40px);
  }

  .start-panel {
    max-width: 35rem;
    margin-inline: auto;
  }

  .start-form {
    margin-top: 22px;
    gap: 12px;
  }

  .start-form .btn {
    padding-block: 14px;
  }

  .start-error {
    margin-top: 14px;
  }

  .start-hint {
    margin-top: 16px;
  }

  @media (max-width: 520px) {
    .start-form {
      flex-direction: column;
      align-items: stretch;
    }

    .start-form .field {
      flex: none;
    }

    .start-form .btn {
      width: 100%;
    }
  }
</style>
