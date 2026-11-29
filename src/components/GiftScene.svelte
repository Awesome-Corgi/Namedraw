<script lang="ts">
  // Purely decorative hero illustration.
</script>

<div class="scene">
  <div class="halo" aria-hidden="true"></div>
  <svg viewBox="0 0 440 440" role="img" aria-label="A forest green gift wrapped with gold ribbon and a cream gift tag">
    <defs>
      <linearGradient id="greenBox" x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0" stop-color="#245B44" />
        <stop offset="0.55" stop-color="#17402F" />
        <stop offset="1" stop-color="#0E2A21" />
      </linearGradient>
      <linearGradient id="greenLid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2C6A4F" />
        <stop offset="1" stop-color="#194534" />
      </linearGradient>
      <linearGradient id="wineBox" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stop-color="#8C2A3A" />
        <stop offset="1" stop-color="#4A121C" />
      </linearGradient>
      <linearGradient id="goldBand" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#B08A45" />
        <stop offset="0.22" stop-color="#E9D3A2" />
        <stop offset="0.5" stop-color="#C7A05B" />
        <stop offset="0.78" stop-color="#E4C88F" />
        <stop offset="1" stop-color="#A5813F" />
      </linearGradient>
      <linearGradient id="goldBandV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#E9D3A2" />
        <stop offset="0.35" stop-color="#C7A05B" />
        <stop offset="1" stop-color="#A5813F" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#E4C88F" stop-opacity="0.55" />
        <stop offset="1" stop-color="#E4C88F" stop-opacity="0" />
      </radialGradient>
      <pattern id="pinstripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#E4C88F" stroke-opacity="0.14" stroke-width="1" />
      </pattern>
      <clipPath id="boxClip">
        <rect x="136" y="214" width="196" height="168" rx="8" />
      </clipPath>
    </defs>

    <ellipse cx="228" cy="394" rx="166" ry="17" fill="#04100C" opacity="0.5" />

    <!-- smaller parcel behind -->
    <g>
      <rect x="44" y="282" width="104" height="94" rx="6" fill="url(#wineBox)" />
      <rect x="44" y="282" width="104" height="94" rx="6" fill="url(#pinstripe)" opacity="0.7" />
      <rect x="38" y="270" width="116" height="26" rx="4" fill="#6E1E2A" />
      <rect x="86" y="270" width="14" height="106" fill="url(#goldBand)" opacity="0.92" />
      <path d="M93 272c-9-17-24-20-30-11-6 8 0 18 13 22" fill="none" stroke="#C7A05B" stroke-width="5" stroke-linecap="round" />
      <path d="M93 272c9-17 24-20 30-11 6 8 0 18-13 22" fill="none" stroke="#C7A05B" stroke-width="5" stroke-linecap="round" />
      <circle cx="93" cy="273" r="4.5" fill="#E4C88F" />
      <rect x="44" y="286" width="104" height="4" fill="#000" opacity="0.12" />
    </g>

    <!-- main parcel -->
    <g>
      <rect x="136" y="214" width="196" height="168" rx="8" fill="url(#greenBox)" />
      <g clip-path="url(#boxClip)">
        <rect x="136" y="214" width="196" height="168" fill="url(#pinstripe)" />
      </g>
      <rect x="128" y="194" width="214" height="34" rx="6" fill="url(#greenLid)" />
      <rect x="128" y="194" width="214" height="34" rx="6" fill="url(#pinstripe)" opacity="0.5" />
      <rect x="132" y="196" width="206" height="1.5" fill="#E4C88F" opacity="0.35" />
      <rect x="132" y="225" width="206" height="1" fill="#04100C" opacity="0.35" />

      <!-- ribbons -->
      <rect x="222" y="194" width="27" height="188" fill="url(#goldBandV)" />
      <rect x="226" y="194" width="4" height="188" fill="#FFF6DE" opacity="0.22" />
      <rect x="136" y="282" width="196" height="25" fill="url(#goldBand)" />
      <rect x="136" y="282" width="196" height="2" fill="#FFF6DE" opacity="0.22" />
      <rect x="136" y="305" width="196" height="2" fill="#04100C" opacity="0.22" />
      <path d="M249 194v188" stroke="#04100C" stroke-opacity="0.18" stroke-width="1.5" />

      <!-- bow -->
      <g class="bow">
        <path d="M232 300c4-30-14-46-24-40-10 6-6 30 2 44" fill="url(#goldBandV)" opacity="0.9" />
        <path d="M239 300c-4-30 14-46 24-40 10 6 6 30-2 44" fill="url(#goldBandV)" opacity="0.9" />
        <path d="M235 199c-26-31-64-37-67-13-3 24 35 24 63 15Z" fill="url(#goldBandV)" stroke="#8F6E33" stroke-opacity="0.35" />
        <path d="M235 199c26-31 64-37 67-13 3 24-35 24-63 15Z" fill="url(#goldBandV)" stroke="#8F6E33" stroke-opacity="0.35" />
        <path d="M235 196c-19-18-30-38-19-47 12-9 24 20 25 45Z" fill="#E9D3A2" opacity="0.95" />
        <path d="M235 196c19-18 30-38 19-47-12-9-24 20-25 45Z" fill="#E9D3A2" opacity="0.95" />
        <path d="M229 204c-8 25-21 44-35 58" fill="none" stroke="url(#goldBandV)" stroke-width="11" stroke-linecap="round" />
        <path d="M241 204c8 25 21 44 35 58" fill="none" stroke="url(#goldBandV)" stroke-width="11" stroke-linecap="round" />
        <ellipse cx="235" cy="198" rx="12" ry="10" fill="#E4C88F" />
        <ellipse cx="232" cy="195" rx="4" ry="3" fill="#FFF6DE" opacity="0.65" />
      </g>

      <!-- tag -->
      <g transform="rotate(9 356 262)">
        <path d="M300 200c22 8 40 24 47 47" fill="none" stroke="#E4C88F" stroke-width="1.6" stroke-opacity="0.7" />
        <rect x="326" y="238" width="84" height="48" rx="7" fill="#F8F1E1" stroke="#C7A05B" stroke-width="1.5" />
        <rect x="332" y="244" width="72" height="36" rx="4" fill="none" stroke="#C7A05B" stroke-opacity="0.45" stroke-dasharray="2 3" />
        <circle cx="334" cy="248" r="3.4" fill="none" stroke="#9A7633" stroke-width="1.4" />
        <text x="342" y="266" font-family="Cormorant Garamond, Georgia, serif" font-size="17" fill="#17402F" letter-spacing="0.5">For you</text>
        <text x="342" y="276" font-family="Inter, sans-serif" font-size="6.5" fill="#9A7633" letter-spacing="1.4">25 · XII</text>
      </g>

      <!-- pine sprig -->
      <g stroke="#C7A05B" stroke-opacity="0.55" stroke-linecap="round" fill="none">
        <path d="M148 388c18-10 34-24 44-40" stroke-width="1.6" />
        <path d="M160 378l-8-9M168 370l-7-9M176 361l-5-9M186 354l-3-9M192 347l1-9" stroke-width="1.3" />
        <path d="M160 378l10-3M170 370l10-2M180 360l9-1M190 353l8 1" stroke-width="1.3" />
      </g>
    </g>

    <!-- gold dust -->
    <g fill="#E4C88F">
      <path d="M74 118l1.6 5.4 5.4 1.6-5.4 1.6L74 132l-1.6-5.4-5.4-1.6 5.4-1.6Z" opacity="0.55" />
      <path d="M362 92l1.3 4.4 4.4 1.3-4.4 1.3-1.3 4.4-1.3-4.4-4.4-1.3 4.4-1.3Z" opacity="0.45" />
      <path d="M398 300l1.1 3.7 3.7 1.1-3.7 1.1-1.1 3.7-1.1-3.7-3.7-1.1 3.7-1.1Z" opacity="0.35" />
      <path d="M118 74l0.9 3 3 0.9-3 0.9-0.9 3-0.9-3-3-0.9 3-0.9Z" opacity="0.3" />
    </g>
  </svg>
</div>

<style>
  .scene {
    position: relative;
    width: 100%;
    max-width: 480px;
    margin-inline: auto;
    filter: drop-shadow(0 34px 40px rgba(0, 0, 0, 0.45));
  }

  .halo {
    position: absolute;
    inset: -12% -8%;
    background: radial-gradient(closest-side, rgba(228, 200, 143, 0.22), transparent 72%);
    filter: blur(6px);
    animation: breathe 9s ease-in-out infinite;
  }

  svg {
    position: relative;
    display: block;
    width: 100%;
    height: auto;
    animation: lift 9s ease-in-out infinite;
  }

  .bow {
    transform-origin: 235px 200px;
  }

  @keyframes lift {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-8px);
    }
  }

  @keyframes breathe {
    0%,
    100% {
      opacity: 0.75;
    }
    50% {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    svg,
    .halo {
      animation: none;
    }
  }
</style>
