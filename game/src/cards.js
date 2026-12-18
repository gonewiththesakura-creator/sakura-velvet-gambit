/**
 * Velvet Gambit — Card catalog, suits, rivals, modes, and deterministic PRNG.
 * Zero external assets; all suit emblems and card motifs are procedural geometry.
 */

export const SUITS = Object.freeze({
  solis: {
    id: 'solis',
    name: 'Solis',
    color: '#f6c453',
    deep: '#b47814',
    soft: 'rgba(246, 196, 83, 0.18)',
    emblem: 'sun',
    motto: 'Solar Crown',
  },
  chalice: {
    id: 'chalice',
    name: 'Chalice',
    color: '#38bdf8',
    deep: '#0369a1',
    soft: 'rgba(56, 189, 248, 0.18)',
    emblem: 'chalice',
    motto: 'Cerulean Tide',
  },
  briar: {
    id: 'briar',
    name: 'Briar',
    color: '#fb7185',
    deep: '#be123c',
    soft: 'rgba(251, 113, 133, 0.18)',
    emblem: 'briar',
    motto: 'Crimson Thorn',
  },
  nocturne: {
    id: 'nocturne',
    name: 'Nocturne',
    color: '#c084fc',
    deep: '#7e22ce',
    soft: 'rgba(192, 132, 252, 0.18)',
    emblem: 'moon',
    motto: 'Violet Crescent',
  },
});

export const SUIT_ORDER = ['solis', 'chalice', 'briar', 'nocturne'];

export const KEYWORDS = Object.freeze({
  TRUMP: {
    id: 'TRUMP',
    label: 'TRUMP',
    color: '#f6c453',
    cardText: '+2 Power on Table Trump',
    summary: '+2 extra power when matching Table Trump',
  },
  ECHO: {
    id: 'ECHO',
    label: 'ECHO',
    color: '#38bdf8',
    cardText: '+Half Rank on Suit Chain',
    summary: 'Matches last trick suit for +half Rank power',
  },
  SIPHON: {
    id: 'SIPHON',
    label: 'SIPHON',
    color: '#fb7185',
    cardText: 'Drain 2 Prest. · +1 Ante',
    summary: 'Drains 2 Prestige and grants +1 Ante next turn',
  },
  WARD: {
    id: 'WARD',
    label: 'WARD',
    color: '#34d399',
    cardText: '+3 Ward Shield on Forge',
    summary: 'Gains +3 Ward shield before clash resolves',
  },
  OVERTURN: {
    id: 'OVERTURN',
    label: 'OVERTURN',
    color: '#c084fc',
    cardText: 'Flip Table Trump to Suit',
    summary: 'Shifts Table Trump to this suit after clash',
  },
});

export const RIVALS = Object.freeze([
  {
    id: 'vesper',
    name: 'Vesper of Brass',
    title: 'Clockwork Tactician',
    favoredSuit: 'solis',
    aggression: 0.45,
    skillBias: 0.6,
    accent: '#f6c453',
    crest: 'sun',
    tauntWin: 'Precision always collects the velvet stakes.',
    tauntLoss: 'A calculated pivot—well played at the felt.',
    bio: 'Favors Solis trumps and disciplined Ward reserves.',
  },
  {
    id: 'sable',
    name: 'Sable of Briar',
    title: 'Thorn Duelist',
    favoredSuit: 'briar',
    aggression: 0.82,
    skillBias: 0.72,
    accent: '#fb7185',
    crest: 'briar',
    tauntWin: 'Every thorn finds an opening in your guard.',
    tauntLoss: 'Sharp counter. Next hand will cut deeper.',
    bio: 'Presses relentless Briar clashes and Siphon pressure.',
  },
  {
    id: 'orin',
    name: 'Grandmaster Orin',
    title: 'Arcane Strategist',
    favoredSuit: 'nocturne',
    aggression: 0.62,
    skillBias: 0.85,
    accent: '#c084fc',
    crest: 'moon',
    tauntWin: 'The crescent shifts before the ink dries.',
    tauntLoss: 'You read the overturn cleanly. Respect.',
    bio: 'Rewrites Table Trump mid-round with Overturn & Echo.',
  },
]);

export const MODES = Object.freeze([
  {
    id: 'parlor',
    name: 'Parlor Duel',
    targetPrestige: 25,
    startWard: 3,
    trumpBonus: 4,
    maxAnte: 4,
    desc: 'First to 25 Prestige · Standard Stakes',
  },
  {
    id: 'gauntlet',
    name: 'Gauntlet Stakes',
    targetPrestige: 30,
    startWard: 4,
    trumpBonus: 5,
    maxAnte: 4,
    desc: 'Race to 30 Prestige · +5 Trump Resonance',
  },
  {
    id: 'daily',
    name: 'Daily Seed',
    targetPrestige: 25,
    startWard: 3,
    trumpBonus: 4,
    maxAnte: 4,
    desc: 'Fixed Daily Shuffle · Fair Tactician Board',
  },
]);

const CARD_TITLES = {
  solis: [
    'Gilded Spark', 'Sunlit Seal', 'Brass Astrolabe', 'Lantern Crest', 'Aureate Decree',
    'Solar Herald', 'Sovereign Coin', 'Crown Diadem', 'Zenith Arch', 'Imperial Helios',
  ],
  chalice: [
    'Dewdrop Vial', 'Tidewell Cup', 'Harbor Glass', 'Azure Basin', 'Misted Ewer',
    'Wavebearer', 'Sapphire Goblet', 'Mirror Font', 'Abyssal Urn', 'Oceanic Grail',
  ],
  briar: [
    'Needle Sprout', 'Crimson Spur', 'Barbed Knot', 'Iron Bramble', 'Scarlet Fang',
    'Thorn Warden', 'Velvet Lash', 'Bloodrose Pike', 'Razor Crown', 'Heartpiercer',
  ],
  nocturne: [
    'Dusk Whisper', 'Velvet Mask', 'Shadow Pivot', 'Silver Sickle', 'Lunar Cipher',
    'Starlight Veil', 'Eclipse Sigil', 'Twilight Pact', 'Umbral Mirror', 'Astral Regent',
  ],
};

const KEYWORD_CYCLE = {
  solis: ['WARD', 'TRUMP', 'ECHO', 'WARD', 'OVERTURN', 'TRUMP', 'SIPHON', 'WARD', 'TRUMP', 'OVERTURN'],
  chalice: ['WARD', 'ECHO', 'SIPHON', 'WARD', 'TRUMP', 'ECHO', 'OVERTURN', 'WARD', 'ECHO', 'SIPHON'],
  briar: ['SIPHON', 'TRUMP', 'ECHO', 'SIPHON', 'TRUMP', 'OVERTURN', 'SIPHON', 'ECHO', 'TRUMP', 'SIPHON'],
  nocturne: ['OVERTURN', 'ECHO', 'WARD', 'OVERTURN', 'SIPHON', 'ECHO', 'OVERTURN', 'TRUMP', 'ECHO', 'OVERTURN'],
};

/** Mulberry32 deterministic PRNG so seeded duels reproduce identically. */
export function createRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailySeedNumber() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  return y * 10000 + m * 100 + d;
}

export function createCard(suitId, rank, copyIndex = 0) {
  const keyword = KEYWORD_CYCLE[suitId][rank - 1];
  const cost = rank <= 2 ? 0 : rank <= 5 ? 1 : rank <= 8 ? 2 : 3;
  return {
    uid: `${suitId}-${rank}-${copyIndex}`,
    suit: suitId,
    rank,
    cost,
    keyword,
    title: CARD_TITLES[suitId][rank - 1],
  };
}

export function buildDeck(rng) {
  const deck = [];
  for (const suitId of SUIT_ORDER) {
    for (let rank = 1; rank <= 10; rank += 1) {
      deck.push(createCard(suitId, rank, 0));
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
