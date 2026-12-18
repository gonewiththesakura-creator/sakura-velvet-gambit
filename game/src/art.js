/**
 * Velvet Gambit — Painterly full-frame SVG card artwork, high-contrast suit emblems,
 * embossed gold-foil card backs, and bespoke Rival portraits.
 */

import { SUITS } from './cards.js';

const PAINTED_BACKDROPS = {
  solis: ['#3d270f', '#241608', '#f6c453'],
  chalice: ['#113352', '#091b2e', '#38bdf8'],
  briar: ['#3f1120', '#200810', '#fb7185'],
  nocturne: ['#261647', '#110924', '#c084fc'],
};

/** High-contrast geometric suit emblem for corners, medallions, and badges. */
export function suitEmblemSvg(suitId, size = 24, className = '') {
  const s = SUITS[suitId] ?? SUITS.solis;
  const cls = className ? ` class="${className}"` : '';
  if (s.emblem === 'sun') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="7.2" fill="${s.color}" stroke="${s.deep}" stroke-width="2"/>
      <circle cx="18" cy="18" r="3" fill="#fffbeb"/>
      <path d="M18 2 L20.8 9 L15.2 9 Z M18 34 L20.8 27 L15.2 27 Z M2 18 L9 15.2 L9 20.8 Z M34 18 L27 15.2 L27 20.8 Z
               M6.7 6.7 L12.4 10.2 L10.2 12.4 Z M29.3 29.3 L23.6 25.8 L25.8 23.6 Z M29.3 6.7 L25.8 12.4 L23.6 10.2 Z M6.7 29.3 L10.2 23.6 L12.4 25.8 Z"
            fill="${s.color}" stroke="${s.deep}" stroke-width="0.9"/>
    </svg>`;
  }
  if (s.emblem === 'chalice') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
      <path d="M8.5 5.5 H27.5 L24.5 16.5 C23.5 20.5 20.8 22.8 18 23.2 C15.2 22.8 12.5 20.5 11.5 16.5 Z"
            fill="${s.color}" stroke="${s.deep}" stroke-width="2"/>
      <path d="M11 11.5 Q14.5 9.2 18 11.5 T25 11.5" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="15.8" y="22.8" width="4.4" height="6.2" fill="${s.color}" stroke="${s.deep}" stroke-width="1.2"/>
      <path d="M10.5 30.5 H25.5 L23.5 27.5 H12.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
    </svg>`;
  }
  if (s.emblem === 'briar') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
      <path d="M18 2.5 L23.8 12.2 L33.5 18 L23.8 23.8 L18 33.5 L12.2 23.8 L2.5 18 L12.2 12.2 Z"
            fill="${s.color}" stroke="${s.deep}" stroke-width="2"/>
      <path d="M18 8 L21.8 18 L18 28 L14.2 18 Z" fill="#ffe4e6"/>
      <circle cx="18" cy="18" r="2.6" fill="${s.deep}"/>
    </svg>`;
  }
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
    <path d="M23.5 5.5 A12.5 12.5 0 1 0 30 25.8 A9.8 9.8 0 1 1 23.5 5.5 Z"
          fill="${s.color}" stroke="${s.deep}" stroke-width="2"/>
    <polygon points="24.5,10 26,13.4 29.6,13.8 26.8,16.2 27.6,19.8 24.5,17.8 21.4,19.8 22.2,16.2 19.4,13.8 23,13.4"
             fill="#f3e8ff" stroke="${s.deep}" stroke-width="0.9"/>
  </svg>`;
}

/** Painted full-frame artwork window with atmospheric sky/depth and layered gold/gemstone vector motifs. */
export function cardIllustrationSvg(card) {
  const s = SUITS[card.suit] ?? SUITS.solis;
  const [skyTop, skyBot, glow] = PAINTED_BACKDROPS[card.suit] ?? PAINTED_BACKDROPS.solis;
  const uid = card.uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const isRoyal = card.rank >= 8;

  let scene = '';
  if (card.suit === 'solis') {
    scene = `
      <path d="M0 78 Q60 62 120 78 L120 90 L0 90 Z" fill="#1b1106" opacity="0.88"/>
      <ellipse cx="60" cy="46" rx="44" ry="16" transform="rotate(-20 60 46)" fill="none" stroke="#fde68a" stroke-width="1.4" stroke-opacity="0.72"/>
      <ellipse cx="60" cy="46" rx="44" ry="16" transform="rotate(20 60 46)" fill="none" stroke="#f6c453" stroke-width="1.6" stroke-opacity="0.88"/>
      <path d="M60 8 L64.5 23 L55.5 23 Z M60 84 L64.5 69 L55.5 69 Z M20 46 L35 41.5 L35 50.5 Z M100 46 L85 41.5 L85 50.5 Z
               M31 18 L43 26 L37 32 Z M89 74 L77 66 L83 60 Z M89 18 L83 32 L77 26 Z M31 74 L37 60 L43 66 Z"
            fill="#f6c453" stroke="#92400e" stroke-width="0.9"/>
      <circle cx="60" cy="46" r="15.5" fill="url(#gem-${uid})" stroke="#fef3c7" stroke-width="1.8"/>
      <circle cx="60" cy="46" r="7" fill="#fffbeb"/>
      ${isRoyal ? `<polygon points="44,16 50,7 60,14 70,7 76,16" fill="#fde68a" stroke="#b47814" stroke-width="1.2"/>` : ''}
    `;
  } else if (card.suit === 'chalice') {
    scene = `
      <circle cx="60" cy="24" r="14" fill="#bae6fd" fill-opacity="0.88" stroke="#e0f2fe" stroke-width="1.2"/>
      <path d="M0 64 Q30 54 60 64 T120 64 L120 90 L0 90 Z" fill="#072238" opacity="0.85"/>
      <path d="M0 72 Q32 64 60 72 T120 72" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-opacity="0.75"/>
      <path d="M36 22 H84 L77 48 C74 58 67 63 60 64 C53 63 46 58 43 48 Z" fill="url(#gem-${uid})" stroke="#e0f2fe" stroke-width="1.8"/>
      <path d="M41 34 Q50 29 60 34 T79 34" fill="none" stroke="#f0f9ff" stroke-width="2" stroke-linecap="round"/>
      <rect x="55.5" y="63.5" width="9" height="13" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="1.4"/>
      <path d="M42 81 H78 L73 75 H47 Z" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.4"/>
      <circle cx="60" cy="45" r="4.5" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.2"/>
    `;
  } else if (card.suit === 'briar') {
    scene = `
      <path d="M10 86 C26 56 38 30 60 12 C82 30 94 56 110 86" fill="none" stroke="#fda4af" stroke-width="1.6" stroke-opacity="0.45"/>
      <path d="M44 14 L54 48 L39 80 L34 48 Z" fill="#fb7185" fill-opacity="0.42" stroke="#fecdd3" stroke-width="1.1" transform="rotate(-15 60 46)"/>
      <path d="M76 14 L86 48 L81 80 L66 48 Z" fill="#fb7185" fill-opacity="0.42" stroke="#fecdd3" stroke-width="1.1" transform="rotate(15 60 46)"/>
      <path d="M60 7 L71 42 L60 85 L49 42 Z" fill="url(#gem-${uid})" stroke="#ffe4e6" stroke-width="1.8"/>
      <path d="M60 16 L65.5 42 L60 72 L54.5 42 Z" fill="#fff1f2"/>
      <path d="M34 46 L60 35 L86 46 L60 57 Z" fill="#e11d48" stroke="#fecdd3" stroke-width="1.5"/>
      <circle cx="60" cy="46" r="5" fill="#881337" stroke="#ffe4e6" stroke-width="1.3"/>
    `;
  } else {
    scene = `
      <circle cx="22" cy="18" r="1.8" fill="#e9d5ff"/><circle cx="96" cy="20" r="2" fill="#f3e8ff"/>
      <circle cx="18" cy="64" r="1.5" fill="#c084fc"/><circle cx="102" cy="68" r="1.9" fill="#e9d5ff"/>
      <circle cx="42" cy="14" r="1.2" fill="#fff"/><circle cx="80" cy="76" r="1.4" fill="#fff"/>
      <path d="M22 18 L60 46 L96 20 M18 64 L60 46 L102 68" stroke="#c084fc" stroke-width="0.9" stroke-dasharray="2 3" stroke-opacity="0.55"/>
      <path d="M72 13 A28 28 0 1 0 87 63 A21 21 0 1 1 72 13 Z" fill="url(#gem-${uid})" stroke="#f3e8ff" stroke-width="1.8"/>
      <path d="M56 31 L70 43 L65 62 L47 62 L42 43 Z" fill="#2e1065" fill-opacity="0.88" stroke="#e9d5ff" stroke-width="1.4"/>
      <polygon points="76,27 79,34 86,35 81,40 82,47 76,43 70,47 71,40 66,35 73,34" fill="#fef3c7" stroke="#7e22ce" stroke-width="1"/>
      <circle cx="56" cy="47" r="5" fill="#e9d5ff"/>
    `;
  }

  return `<svg class="card-art-svg" viewBox="0 0 120 90" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyBot}"/>
      </linearGradient>
      <radialGradient id="aura-${uid}" cx="50%" cy="46%" r="55%">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="gem-${uid}" cx="42%" cy="38%" r="62%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
        <stop offset="48%" stop-color="${s.color}" stop-opacity="0.98"/>
        <stop offset="100%" stop-color="${s.deep}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="120" height="90" rx="6" fill="url(#sky-${uid})"/>
    <rect x="0" y="0" width="120" height="90" rx="6" fill="url(#aura-${uid})"/>
    ${scene}
  </svg>`;
}

/** Embossed gold-foil emerald parlor card back SVG for Rival hand & stacks. */
export function cardBackSvg() {
  return `<svg class="card-back-svg" viewBox="0 0 70 100" aria-hidden="true">
    <defs>
      <pattern id="herring" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 5 L5 0 L10 5 L5 10 Z" fill="none" stroke="#d4a64a" stroke-opacity="0.28" stroke-width="0.9"/>
      </pattern>
    </defs>
    <rect x="3" y="3" width="64" height="94" rx="7" fill="#092d20" stroke="#f6c453" stroke-width="2"/>
    <rect x="8" y="8" width="54" height="84" rx="5" fill="url(#herring)" stroke="#d4a64a" stroke-opacity="0.65" stroke-width="1.2"/>
    <polygon points="35,22 50,50 35,78 20,50" fill="#0f4733" stroke="#f6c453" stroke-width="1.6"/>
    <circle cx="35" cy="50" r="8" fill="#175c43" stroke="#fde68a" stroke-width="1.4"/>
    <circle cx="35" cy="50" r="3" fill="#f6c453"/>
  </svg>`;
}

/** Bespoke illustrated Rival Portrait Emblems for HUD and Title selector. */
export function rivalPortraitSvg(rivalId, size = 44) {
  if (rivalId === 'vesper') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#2b1e0a" stroke="#f6c453" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="15" fill="none" stroke="#d4a64a" stroke-width="1.4" stroke-dasharray="3 2"/>
      <path d="M13 33 C14 25 34 25 35 33" fill="#b47814" stroke="#fde68a" stroke-width="1.3"/>
      <circle cx="24" cy="19" r="7" fill="#fef3c7" stroke="#b47814" stroke-width="1.5"/>
      <circle cx="27" cy="18" r="3.2" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
      <path d="M17 13 L24 8 L31 13" fill="none" stroke="#f6c453" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  if (rivalId === 'sable') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#2d0c16" stroke="#fb7185" stroke-width="2.2"/>
      <path d="M12 34 C15 24 33 24 36 34" fill="#9f1239" stroke="#fecdd3" stroke-width="1.3"/>
      <polygon points="24,8 31,20 24,27 17,20" fill="#ffe4e6" stroke="#be123c" stroke-width="1.5"/>
      <path d="M11 19 L17 14 M37 19 L31 14" stroke="#fb7185" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="21" cy="19" r="1.4" fill="#881337"/>
      <circle cx="27" cy="19" r="1.4" fill="#881337"/>
    </svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#1e0c33" stroke="#c084fc" stroke-width="2.2"/>
    <path d="M12 34 C14 23 34 23 36 34" fill="#581c87" stroke="#e9d5ff" stroke-width="1.3"/>
    <path d="M29 10 A10 10 0 1 0 33 25 A7.5 7.5 0 1 1 29 10 Z" fill="#e9d5ff" stroke="#7e22ce" stroke-width="1.3"/>
    <polygon points="24,13 25.5,17 29.5,17.5 26.5,20 27.2,24 24,21.8 20.8,24 21.5,20 18.5,17.5 22.5,17" fill="#f3e8ff"/>
  </svg>`;
}
