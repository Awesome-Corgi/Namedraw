<script lang="ts">
  import GiftScene from '../components/GiftScene.svelte';
  import { api, ApiError } from '../lib/api';
  import { navigate } from '../lib/router.svelte';
  import { saveOrganizerKey } from '../lib/storage';

  let title = $state('');
  let busy = $state(false);
  let error = $state('');

  const steps = [
    {
      numeral: 'I',
      title: 'Wrap it up',
      copy: 'Name the drawing, add your people, then send one link to the group chat.'
    },
    {
      numeral: 'II',
      title: 'Set the rules',
      copy: 'Keep partners, siblings or the two who always bicker apart — one-way or mutual.'
    },
    {
      numeral: 'III',
      title: 'Everyone unwraps',
      copy: 'Each person claims their own name and opens a private result, wrapped in gold ribbon.'
    }
  ];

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
        caught instanceof ApiError ? caught.message : 'The drawing could not be created. Please try again.';
      busy = false;
    }
  }

  function focusCreate() {
    const panel = document.getElementById('create');
    panel?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => document.getElementById('drawing-title')?.focus(), 420);
  }
</script>

<section class="hero shell">
  <div class="hero-copy">
    <p class="eyebrow">Secret Santa, wrapped properly</p>
    <h1 class="hero-title">Unwrap a little <em>mystery</em> this Christmas.</h1>
    <p class="hero-lede">
      A name drawing that feels like a gift. Send one link, let everyone claim their own name, and
      watch each person open a private reveal — no apps, no accounts, no group-chat chaos.
    </p>
    <div class="btn-row">
      <button class="btn btn-gold" type="button" onclick={focusCreate}>
        Create your drawing
      </button>
      <a class="btn btn-ghost" href="#how">See how it works</a>
    </div>
    <p class="hero-note">Free to use · Ready in about a minute</p>
  </div>

  <div class="hero-art">
    <GiftScene />
  </div>
</section>

<section class="shell create-section" id="create">
  <div class="panel panel-stitch create-panel">
    <div class="create-head">
      <div>
        <p class="section-label">Start here</p>
        <h2 class="panel-title">Name your drawing</h2>
        <p class="panel-intro">
          Something your people will recognise at a glance — “Christmas Eve 2026”, “The Murphy
          Secret Santa”.
        </p>
      </div>
      <span class="tag">Takes a minute</span>
    </div>

    <form onsubmit={create} class="field-row create-form">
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
          Create drawing
        {/if}
      </button>
    </form>

    {#if error}
      <p class="alert create-error" role="alert">{error}</p>
    {/if}

    <p class="hint create-hint">
      You will get a private organizer page and one sharing link for everyone else.
    </p>
  </div>
</section>

<section class="shell how" id="how">
  <div class="how-head">
    <p class="eyebrow">How it works</p>
    <h2 class="how-title">Three small steps, one lovely morning.</h2>
  </div>

  <ol class="steps">
    {#each steps as step}
      <li class="step">
        <span class="step-numeral">{step.numeral}</span>
        <h3 class="step-title">{step.title}</h3>
        <p class="step-copy">{step.copy}</p>
      </li>
    {/each}
  </ol>

  <p class="privacy-note">
    Names are drawn on the server with a cryptographically secure shuffle. Participants only ever
    see their own assignment — never the full list.
  </p>
</section>

<style>
  .hero {
    display: grid;
    grid-template-columns: 1.02fr 0.98fr;
    gap: clamp(20px, 4vw, 56px);
    align-items: center;
    padding: clamp(30px, 5vw, 62px) 0 clamp(44px, 6vw, 84px);
  }

  .hero-copy {
    max-width: 33rem;
  }

  .hero-title {
    font-size: clamp(2.7rem, 5.4vw, 4.35rem);
    color: var(--cream);
    margin: 18px 0 20px;
  }

  .hero-title em {
    font-style: italic;
    color: var(--gold-light);
    padding-right: 0.06em;
  }

  .hero-lede {
    font-size: 1.02rem;
    line-height: 1.72;
    color: rgba(248, 241, 225, 0.74);
    max-width: 44ch;
    margin-bottom: 28px;
  }

  .hero-note {
    margin-top: 18px;
    font-size: 0.78rem;
    letter-spacing: 0.06em;
    color: rgba(248, 241, 225, 0.45);
  }

  .hero-art {
    position: relative;
    display: flex;
    justify-content: center;
  }

  .create-section {
    scroll-margin-top: 24px;
  }

  .create-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 18px;
    flex-wrap: wrap;
    margin-bottom: 22px;
  }

  .create-head .tag {
    margin-top: 4px;
  }

  .create-form {
    gap: 12px;
  }

  .create-form .btn {
    padding-block: 14px;
  }

  .create-error {
    margin-top: 14px;
  }

  .create-hint {
    margin-top: 14px;
  }

  .how {
    padding-top: clamp(46px, 7vw, 82px);
    scroll-margin-top: 24px;
  }

  .how-head {
    max-width: 34rem;
    margin-bottom: 34px;
  }

  .how-title {
    font-size: clamp(1.9rem, 3.4vw, 2.7rem);
    margin-top: 14px;
    color: var(--cream);
  }

  .steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }

  .step {
    position: relative;
    padding: 26px 24px 24px;
    border-radius: 18px;
    border: 1px solid rgba(199, 160, 91, 0.22);
    background:
      linear-gradient(170deg, rgba(248, 241, 225, 0.07), rgba(248, 241, 225, 0.02));
    transition:
      border-color 0.3s var(--ease),
      transform 0.3s var(--ease),
      background-color 0.3s var(--ease);
  }

  .step:hover {
    border-color: rgba(228, 200, 143, 0.42);
    transform: translateY(-2px);
  }

  .step::after {
    content: '';
    position: absolute;
    top: 0;
    left: 24px;
    width: 34px;
    height: 2px;
    background: linear-gradient(90deg, var(--gold), transparent);
  }

  .step-numeral {
    font-family: var(--font-display);
    font-size: 1.05rem;
    letter-spacing: 0.16em;
    color: var(--gold-light);
  }

  .step-title {
    font-size: 1.42rem;
    color: var(--cream);
    margin: 10px 0 8px;
  }

  .step-copy {
    font-size: 0.9rem;
    line-height: 1.65;
    color: rgba(248, 241, 225, 0.62);
  }

  .privacy-note {
    margin-top: 30px;
    padding-left: 18px;
    border-left: 1px solid rgba(199, 160, 91, 0.35);
    max-width: 62ch;
    font-size: 0.84rem;
    line-height: 1.7;
    color: rgba(248, 241, 225, 0.5);
  }

  @media (max-width: 900px) {
    .hero {
      grid-template-columns: 1fr;
      text-align: left;
      padding-top: 18px;
    }

    .hero-art {
      order: -1;
      max-width: 340px;
      margin-inline: auto;
    }

    .steps {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 520px) {
    .hero-title {
      font-size: clamp(2.4rem, 9vw, 3rem);
    }

    .create-form {
      flex-direction: column;
      align-items: stretch;
    }

    .create-form .field {
      flex: none;
    }

    .create-form .btn {
      width: 100%;
    }
  }
</style>
