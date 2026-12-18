/**
 * Velvet Gambit — Collectible Parlor Relics with bespoke SVG crests and passive match effects.
 */

export const RELICS = Object.freeze([
  {
    id: 'astrolabe',
    name: 'Brass Astrolabe',
    short: 'Solis +2 Ward',
    desc: 'Playing a Solis card on Solis Trump grants +2 Ward.',
    accent: '#f6c453',
  },
  {
    id: 'pendulum',
    name: 'Crimson Pendulum',
    short: '+2 Power Behind',
    desc: 'Gain +2 Clash Power whenever trailing in Prestige.',
    accent: '#fb7185',
  },
  {
    id: 'ledger',
    name: 'Velvet Ledger',
    short: '2x Refunds 1 Ante',
    desc: 'Winning a Double Stakes clash refunds 1 Ante crystal.',
    accent: '#38bdf8',
  },
  {
    id: 'thimble',
    name: 'Briar Signet',
    short: 'Siphon +1 Drain',
    desc: 'Your Siphon cards drain +1 additional Rival Prestige.',
    accent: '#f43f5e',
  },
  {
    id: 'hourglass',
    name: 'Azure Glass',
    short: 'Reserve +1 Ward',
    desc: 'Using Reserve [E] grants +1 Ward shield immediately.',
    accent: '#2dd4bf',
  },
  {
    id: 'compass',
    name: 'Lunar Compass',
    short: 'Overturn +1 Prest.',
    desc: 'Shifting Table Trump with Overturn awards +1 Prestige.',
    accent: '#c084fc',
  },
]);

export function getRelicConfig(relicId) {
  return RELICS.find((r) => r.id === relicId) ?? RELICS[0];
}

export function pickRivalRelic(rivalId) {
  if (rivalId === 'vesper') return RELICS[0];
  if (rivalId === 'sable') return RELICS[3];
  return RELICS[5];
}

/** Crisp SVG crest for each Parlor Relic. */
export function relicIconSvg(relicId, size = 26) {
  if (relicId === 'astrolabe') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#2a1e10" stroke="#f6c453" stroke-width="2"/>
      <ellipse cx="16" cy="16" rx="10" ry="4.5" transform="rotate(-30 16 16)" fill="none" stroke="#fde68a" stroke-width="1.5"/>
      <circle cx="16" cy="16" r="3.2" fill="#f6c453"/>
    </svg>`;
  }
  if (relicId === 'pendulum') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#2e111b" stroke="#fb7185" stroke-width="2"/>
      <line x1="16" y1="6" x2="16" y2="20" stroke="#fecdd3" stroke-width="1.8"/>
      <polygon points="16,16 21,22 16,27 11,22" fill="#fb7185" stroke="#fff1f2" stroke-width="1"/>
    </svg>`;
  }
  if (relicId === 'ledger') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="5" fill="#0f273d" stroke="#38bdf8" stroke-width="2"/>
      <polygon points="16,9 22,16 16,23 10,16" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/>
    </svg>`;
  }
  if (relicId === 'thimble') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#2e111b" stroke="#f43f5e" stroke-width="2"/>
      <path d="M16 7 L22 16 L16 25 L10 16 Z" fill="#fda4af" stroke="#881337" stroke-width="1.4"/>
    </svg>`;
  }
  if (relicId === 'hourglass') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#0e2a29" stroke="#2dd4bf" stroke-width="2"/>
      <path d="M10 8 H22 L16 16 L22 24 H10 L16 16 Z" fill="#5eead4" stroke="#0f766e" stroke-width="1.2"/>
    </svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="12" fill="#1a1230" stroke="#c084fc" stroke-width="2"/>
    <polygon points="16,6 19,14 26,16 19,18 16,26 13,18 6,16 13,14" fill="#e9d5ff" stroke="#7e22ce" stroke-width="1.2"/>
  </svg>`;
}
