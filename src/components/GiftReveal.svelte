<script lang="ts">
  let {
    recipient,
    giverName = ''
  }: { recipient: string; giverName?: string } = $props();

  let opened = $state(false);

  const sparkles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
</script>

<div class="reveal" class:is-open={opened}>
  <div class="stage">
    <div class="halo" aria-hidden="true"></div>

    <div class="gift" aria-hidden="true">
      <div class="box">
        <div class="weave"></div>
        <div class="ribbon-v"></div>
        <div class="ribbon-h"></div>
      </div>
      <div class="lid">
        <div class="lid-ribbon"></div>
        <svg class="bow" viewBox="0 0 120 70">
          <defs>
            <linearGradient id="bowGold" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" stop-color="#F0D8A5" />
              <stop offset="0.55" stop-color="#C7A05B" />
              <stop offset="1" stop-color="#A5813F" />
            </linearGradient>
          </defs>
          <path d="M60 38c-14-20-34-24-37-9-3 15 20 18 37 12Z" fill="url(#bowGold)" />
          <path d="M60 38c14-20 34-24 37-9 3 15-20 18-37 12Z" fill="url(#bowGold)" />
          <path d="M60 36c-10-11-15-24-8-28 8-4 13 13 12 27Z" fill="#F0D8A5" />
          <path d="M60 36c10-11 15-24 8-28-8-4-13 13-12 27Z" fill="#F0D8A5" />
          <path d="M56 42c-4 12-11 21-19 27" fill="none" stroke="url(#bowGold)" stroke-width="7" stroke-linecap="round" />
          <path d="M64 42c4 12 11 21 19 27" fill="none" stroke="url(#bowGold)" stroke-width="7" stroke-linecap="round" />
          <ellipse cx="60" cy="38" rx="7" ry="6" fill="#F0D8A5" />
        </svg>
      </div>
    </div>

    <div class="sparkles" aria-hidden="true">
      {#each sparkles as sparkle}
        <span style={`--i:${sparkle}`}></span>
      {/each}
    </div>

    <div class="tag-card" aria-hidden={!opened}>
      <span class="tag-hole" aria-hidden="true"></span>
      <p class="tag-label">Your gift is for</p>
      <p class="tag-name">{recipient}</p>
      <p class="tag-note">Keep it under your hat — that is half the fun.</p>
      {#if giverName}
        <p class="tag-signed">— {giverName}</p>
      {/if}
    </div>
  </div>

  <div class="controls">
    {#if !opened}
      <button class="btn btn-gold" type="button" onclick={() => (opened = true)}>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3 8.5h14v8.5H3z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M2 5.5h16v3H2zM10 5.5V17" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M10 5.5C8.4 2.6 5.6 2 4.8 3.4c-.7 1.3 1.3 2.5 5.2 2.1Zm0 0c1.6-2.9 4.4-3.5 5.2-2.1.7 1.3-1.3 2.5-5.2 2.1Z" fill="currentColor" />
        </svg>
        Unwrap your gift
      </button>
      <p class="seal">Sealed with gold ribbon, just for you</p>
    {:else}
      <button class="btn btn-quiet wrap-back" type="button" onclick={() => (opened = false)}>
        Wrap it back up
      </button>
    {/if}
  </div>
</div>

<style>
  .reveal {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    text-align: center;
  }

  .stage {
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 330px;
    isolation: isolate;
  }

  .stage > * {
    grid-area: 1 / 1;
  }

  .halo {
    width: min(420px, 92%);
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(199, 160, 91, 0.22), transparent 70%);
    filter: blur(4px);
    transition: opacity 0.8s ease;
  }

  /* ── gift ─────────────────────────────────────────────── */

  .gift {
    position: relative;
    width: 208px;
    height: 176px;
    margin-top: 26px;
    transition: opacity 0.5s ease 0.28s;
  }

  .box {
    position: absolute;
    left: 16px;
    bottom: 0;
    width: 176px;
    height: 126px;
    border-radius: 8px;
    background: linear-gradient(160deg, #245b44, #17402f 58%, #0e2a21);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      0 22px 34px -24px rgba(0, 0, 0, 0.95);
    overflow: hidden;
    transition:
      transform 0.85s cubic-bezier(0.3, 0.8, 0.2, 1) 0.16s,
      opacity 0.6s ease 0.2s;
  }

  .weave {
    position: absolute;
    inset: 0;
    background-image:
      repeating-linear-gradient(45deg, rgba(228, 200, 143, 0.16) 0 1px, transparent 1px 9px),
      repeating-linear-gradient(-45deg, rgba(228, 200, 143, 0.1) 0 1px, transparent 1px 9px);
  }

  .ribbon-v,
  .ribbon-h {
    position: absolute;
    background: linear-gradient(90deg, #a5813f, #e9d3a2 34%, #c7a05b 68%, #a5813f);
  }

  .ribbon-v {
    left: 50%;
    top: 0;
    width: 26px;
    height: 100%;
    transform: translateX(-50%);
    transition: transform 0.5s cubic-bezier(0.6, 0, 0.2, 1);
    transform-origin: top center;
    z-index: 2;
  }

  .ribbon-h {
    left: 0;
    right: 0;
    top: 40px;
    height: 22px;
    background: linear-gradient(180deg, #e9d3a2, #c7a05b 60%, #a5813f);
    transition: transform 0.5s cubic-bezier(0.6, 0, 0.2, 1);
    z-index: 2;
  }

  .lid {
    position: absolute;
    left: 4px;
    top: 20px;
    width: 200px;
    height: 38px;
    border-radius: 7px;
    background: linear-gradient(180deg, #2c6a4f, #194534);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      0 12px 20px -14px rgba(0, 0, 0, 0.9);
    transition:
      transform 0.9s cubic-bezier(0.3, 0.8, 0.2, 1),
      opacity 0.7s ease 0.12s;
    z-index: 3;
  }

  .lid-ribbon {
    position: absolute;
    left: 50%;
    top: 0;
    width: 26px;
    height: 100%;
    transform: translateX(-50%);
    background: linear-gradient(90deg, #a5813f, #e9d3a2 40%, #c7a05b 70%, #a5813f);
  }

  .bow {
    position: absolute;
    left: 50%;
    bottom: -6px;
    width: 118px;
    height: 69px;
    transform: translateX(-50%);
    filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.35));
    transition:
      transform 0.9s cubic-bezier(0.3, 0.8, 0.2, 1),
      opacity 0.6s ease 0.1s;
  }

  /* ── opened state ─────────────────────────────────────── */

  .is-open .lid {
    transform: translate(58px, -128px) rotate(19deg);
    opacity: 0;
  }

  .is-open .bow {
    transform: translate(52px, -136px) rotate(26deg) scale(0.9);
    opacity: 0;
  }

  .is-open .box {
    transform: translateY(34px) scale(0.72);
    opacity: 0;
  }

  .is-open .stage {
    min-height: 0;
  }

  .is-open .halo {
    width: 0;
    height: 0;
    opacity: 0;
  }

  .is-open .ribbon-v {
    transform: translateX(-50%) scaleY(0);
  }

  .is-open .ribbon-h {
    transform: scaleX(0);
  }

  .is-open .gift {
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 0.5s ease 0.3s,
      visibility 0s linear 0.85s;
  }

  /* ── tag card ─────────────────────────────────────────── */

  .tag-card {
    position: relative;
    width: min(340px, 100%);
    padding: 40px 28px 30px;
    border-radius: 6px 18px 18px 18px;
    background: linear-gradient(170deg, #fdf8ee, #f3e8d2);
    border: 1px solid rgba(154, 118, 51, 0.34);
    color: var(--ink);
    box-shadow:
      0 40px 60px -40px rgba(0, 0, 0, 0.95),
      0 2px 0 rgba(255, 255, 255, 0.7) inset;
    opacity: 0;
    transform: translateY(18px) rotate(3deg) scale(0.9);
    transition:
      opacity 0.6s ease 0.34s,
      transform 0.8s cubic-bezier(0.2, 0.9, 0.2, 1) 0.34s;
    pointer-events: none;
  }

  .tag-card::after {
    content: '';
    position: absolute;
    inset: 9px;
    border-radius: 3px 12px 12px 12px;
    border: 1px dashed rgba(154, 118, 51, 0.3);
    pointer-events: none;
  }

  .is-open .tag-card {
    opacity: 1;
    transform: rotate(-1.5deg);
    pointer-events: auto;
  }

  .tag-hole {
    position: absolute;
    top: 14px;
    left: 50%;
    width: 12px;
    height: 12px;
    margin-left: -6px;
    border-radius: 50%;
    background: var(--forest-900);
    box-shadow: 0 0 0 3px rgba(199, 160, 91, 0.55);
  }

  .tag-label {
    font-size: 0.7rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gold-ink);
    font-weight: 600;
    margin-bottom: 4px;
  }

  .tag-name {
    font-family: var(--font-display);
    font-size: clamp(2.1rem, 6vw, 2.9rem);
    text-wrap: balance;
    line-height: 1.05;
    color: var(--forest-900);
    overflow-wrap: anywhere;
  }

  .tag-note {
    margin-top: 12px;
    font-size: 0.86rem;
    color: var(--ink-soft);
  }

  .tag-signed {
    margin-top: 10px;
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1rem;
    color: var(--gold-ink);
  }

  /* ── sparkles ─────────────────────────────────────────── */

  .sparkles {
    /* Absolutely placed so the burst never props the stage open. */
    position: absolute;
    top: 50%;
    left: 50%;
    width: 300px;
    height: 300px;
    margin: -150px 0 0 -150px;
    pointer-events: none;
  }

  .sparkles span {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #e4c88f;
    opacity: 0;
    box-shadow: 0 1px 7px rgba(228, 200, 143, 0.7);
  }

  .is-open .sparkles span {
    animation: burst 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
    animation-delay: calc(0.14s + var(--i) * 0.035s);
  }

  @keyframes burst {
    0% {
      opacity: 0;
      transform: rotate(calc(var(--i) * 36deg)) translateY(0) scale(0.4);
    }
    30% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: rotate(calc(var(--i) * 36deg + 14deg)) translateY(-118px) scale(0.9);
    }
  }

  /* ── controls ─────────────────────────────────────────── */

  .controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    min-height: 74px;
  }

  .seal {
    font-size: 0.76rem;
    letter-spacing: 0.04em;
    color: var(--ink-soft);
    font-style: italic;
  }

  .wrap-back {
    background: transparent;
  }

  @media (max-width: 420px) {
    .stage {
      min-height: 300px;
    }

    .gift {
      transform: scale(0.92);
    }
  }
</style>
