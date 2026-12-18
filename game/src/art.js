/**
 * Velvet Gambit — Bespoke layered SVG card artwork, suit emblems, rival portraits,
 * and embossed gold-foil card backs (100% offline, zero external assets).
 */

import { SUITS } from './cards.js';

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

/** Rich layered SVG centerpiece illustration tailored by suit & rank tier. */
export function cardIllustrationSvg(card) {
  const s = SUITS[card.suit] ?? SUITS.solis;
  const uid = card.uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const tier = card.rank >= 8 ? 'royal' : card.rank >= 5 ? 'adept' : 'initiate';

  const halo =
    tier === 'royal'
      ? `<circle cx="60" cy="56" r="46" fill="none" stroke="${s.color}" stroke-width="1.6" stroke-dasharray="5 3" stroke-opacity="0.72"/>
         <circle cx="60" cy="56" r="39" fill="none" stroke="${s.deep}" stroke-width="1" stroke-opacity="0.45"/>`
      : tier === 'adept'
        ? `<circle cx="60" cy="56" r="42" fill="none" stroke="${s.color}" stroke-width="1.3" stroke-dasharray="3 4" stroke-opacity="0.55"/>`
        : `<circle cx="60" cy="56" r="38" fill="none" stroke="${s.color}" stroke-width="1.1" stroke-opacity="0.35"/>`;

  let body = '';
  if (card.suit === 'solis') {
    body = `
      <ellipse cx="60" cy="56" rx="41" ry="18" transform="rotate(-24 60 56)" fill="none" stroke="${s.deep}" stroke-width="1.5" stroke-opacity="0.55"/>
      <ellipse cx="60" cy="56" rx="41" ry="18" transform="rotate(24 60 56)" fill="none" stroke="${s.color}" stroke-width="1.7" stroke-opacity="0.8"/>
      <circle cx="60" cy="56" r="24" fill="none" stroke="${s.deep}" stroke-width="1.6" stroke-opacity="0.65"/>
      <path d="M60 14 L65 30 L55 30 Z M60 98 L65 82 L55 82 Z M18 56 L34 51 L34 61 Z M102 56 L86 51 L86 61 Z
               M29 25 L43 34 L36 41 Z M91 87 L77 78 L84 71 Z M91 25 L84 41 L77 34 Z M29 87 L36 71 L43 78 Z"
            fill="${s.color}" stroke="${s.deep}" stroke-width="1"/>
      <circle cx="60" cy="56" r="15" fill="url(#rad-${uid})" stroke="${s.deep}" stroke-width="2"/>
      <circle cx="60" cy="56" r="7" fill="#fffbeb" stroke="${s.deep}" stroke-width="1.2"/>
      ${tier === 'royal' ? `<polygon points="44,24 50,14 60,21 70,14 76,24" fill="${s.color}" stroke="${s.deep}" stroke-width="1.4"/>` : ''}
    `;
  } else if (card.suit === 'chalice') {
    body = `
      <path d="M22 72 Q40 60 60 72 T98 72" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-opacity="0.7"/>
      <path d="M26 81 Q43 71 60 81 T94 81" fill="none" stroke="${s.deep}" stroke-width="1.8" stroke-opacity="0.5"/>
      <circle cx="60" cy="34" r="14" fill="#e0f2fe" fill-opacity="0.75" stroke="${s.color}" stroke-width="1.4"/>
      <path d="M36 30 H84 L77 56 C74 66 67 72 60 73 C53 72 46 66 43 56 Z" fill="url(#rad-${uid})" stroke="${s.deep}" stroke-width="2.1"/>
      <path d="M41 42 Q50 37 60 42 T79 42" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>
      <rect x="55.5" y="72.5" width="9" height="14" rx="2" fill="${s.color}" stroke="${s.deep}" stroke-width="1.6"/>
      <path d="M42 91 H78 L73 85 H47 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.8"/>
      <circle cx="60" cy="54" r="4.5" fill="#f0f9ff" stroke="${s.deep}" stroke-width="1.1"/>
    `;
  } else if (card.suit === 'briar') {
    body = `
      <path d="M28 84 C36 62 42 40 60 20 C78 40 84 62 92 84" fill="none" stroke="${s.deep}" stroke-width="2.2" stroke-opacity="0.55"/>
      <path d="M46 18 L55 56 L40 88 L35 56 Z" fill="${s.color}" fill-opacity="0.35" stroke="${s.deep}" stroke-width="1.4" transform="rotate(-14 60 56)"/>
      <path d="M74 18 L85 56 L80 88 L65 56 Z" fill="${s.color}" fill-opacity="0.35" stroke="${s.deep}" stroke-width="1.4" transform="rotate(14 60 56)"/>
      <path d="M60 12 L71 50 L60 96 L49 50 Z" fill="url(#rad-${uid})" stroke="${s.deep}" stroke-width="2.1"/>
      <path d="M60 22 L66 50 L60 84 L54 50 Z" fill="#ffe4e6"/>
      <path d="M36 56 L60 44 L84 56 L60 68 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.8"/>
      <circle cx="60" cy="56" r="5" fill="#881337" stroke="#fecdd3" stroke-width="1.2"/>
    `;
  } else {
    body = `
      <circle cx="34" cy="28" r="2.2" fill="${s.color}"/>
      <circle cx="88" cy="30" r="2" fill="${s.color}"/>
      <circle cx="28" cy="72" r="1.8" fill="${s.color}"/>
      <circle cx="90" cy="76" r="2.4" fill="${s.color}"/>
      <path d="M34 28 L60 56 L88 30 M28 72 L60 56 L90 76" stroke="${s.color}" stroke-width="1" stroke-dasharray="2 3" stroke-opacity="0.55"/>
      <path d="M72 20 A30 30 0 1 0 88 72 A23 23 0 1 1 72 20 Z" fill="url(#rad-${uid})" stroke="${s.deep}" stroke-width="2.1"/>
      <path d="M56 38 L70 50 L65 70 L47 70 L42 50 Z" fill="#2e1065" fill-opacity="0.82" stroke="${s.color}" stroke-width="1.6"/>
      <polygon points="75,34 78,41 85,42 80,47 81,54 75,50 69,54 70,47 65,42 72,41" fill="#f3e8ff" stroke="${s.deep}" stroke-width="1.1"/>
      <circle cx="56" cy="54" r="5.5" fill="#e9d5ff" stroke="${s.deep}" stroke-width="1.2"/>
    `;
  }

  return `<svg class="card-art-svg" viewBox="0 0 120 112" aria-hidden="true">
    <defs>
      <radialGradient id="rad-${uid}" cx="45%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
        <stop offset="45%" stop-color="${s.color}" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="${s.deep}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    ${halo}
    ${body}
  </svg>`;
}

/** Embossed gold-foil emerald parlor card back SVG for Rival hand & stacks. */
export function cardBackSvg() {
  return `<svg class="card-back-svg" viewBox="0 0 70 100" aria-hidden="true">
    <defs>
      <pattern id="herring" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 5 L5 0 L10 5 L5 10 Z" fill="none" stroke="#d4a64a" stroke-opacity="0.24" stroke-width="0.9"/>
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
