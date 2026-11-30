<script lang="ts">
  const COUNT = 22;
  const flakes = Array.from({ length: COUNT }, (_, index) => {
    const golden = (index * 137.5) % 100;
    return {
      left: golden,
      size: 2 + ((index * 7) % 4),
      duration: 22 + ((index * 5) % 18),
      delay: -((index * 3.7) % 30),
      drift: ((index % 2 === 0 ? 1 : -1) * (12 + ((index * 11) % 26))),
      opacity: 0.18 + ((index * 13) % 30) / 100
    };
  });
</script>

<div class="snow" aria-hidden="true">
  {#each flakes as flake}
    <span
      class="flake"
      style={`--left:${flake.left}%;--size:${flake.size}px;--duration:${flake.duration}s;--delay:${flake.delay}s;--drift:${flake.drift}px;--opacity:${flake.opacity}`}
    ></span>
  {/each}
</div>

<style>
  .snow {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }

  .flake {
    position: absolute;
    top: -8vh;
    left: var(--left);
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    background: #f8f1e1;
    opacity: var(--opacity);
    filter: blur(0.3px);
    animation: drift var(--duration) linear var(--delay) infinite;
  }

  .flake:nth-child(3n) {
    background: #e4c88f;
    box-shadow: 0 1px 5px rgba(228, 200, 143, 0.5);
  }

  @keyframes drift {
    0% {
      transform: translate3d(0, -10vh, 0) scale(0.9);
    }
    50% {
      transform: translate3d(var(--drift), 55vh, 0) scale(1);
    }
    100% {
      transform: translate3d(calc(var(--drift) * -0.4), 118vh, 0) scale(0.95);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .snow {
      display: none;
    }
  }
</style>
