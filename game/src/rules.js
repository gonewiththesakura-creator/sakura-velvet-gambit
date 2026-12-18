/**
 * Velvet Gambit — Match state, Reserve slot, Double Stakes gambit, trick resolution, and scoring.
 */

import {
  buildDeck,
  createRng,
  dailySeedNumber,
  MODES,
  RIVALS,
  SUIT_ORDER,
} from './cards.js';

export const HAND_SIZE = 5;

export function getModeConfig(modeId) {
  return MODES.find((m) => m.id === modeId) ?? MODES[0];
}

export function getRivalConfig(rivalId) {
  return RIVALS.find((r) => r.id === rivalId) ?? RIVALS[0];
}

/** Create a fresh duel state ready for play. */
export function createMatch({ rivalId = 'vesper', modeId = 'parlor', seed = null } = {}) {
  const mode = getModeConfig(modeId);
  const rival = getRivalConfig(rivalId);
  const resolvedSeed =
    seed !== null ? seed : mode.id === 'daily' ? dailySeedNumber() : (Date.now() ^ 0x51a7b3) >>> 0;
  const rng = createRng(resolvedSeed);
  const deck = buildDeck(rng);

  const playerHand = deck.splice(0, HAND_SIZE);
  const rivalHand = deck.splice(0, HAND_SIZE);
  const trumpSuit = SUIT_ORDER[Math.floor(rng() * SUIT_ORDER.length)];
  const telegraphIndex = pickInitialTelegraph(rivalHand, trumpSuit, rival);

  return {
    phase: 'playing', // 'playing' | 'victory' | 'defeat'
    modeId: mode.id,
    rivalId: rival.id,
    seed: resolvedSeed,
    targetPrestige: mode.targetPrestige,
    trumpBonus: mode.trumpBonus,
    maxAnte: mode.maxAnte,
    turn: 1,
    trumpSuit,
    lastTrickSuit: null,
    chainCount: 0,
    bankStakes: false, // false = FORGE SKILL, true = BANK STAKES
    doubleStakes: false, // true = x2 Prestige swing on trick (costs 1 Ante)
    player: {
      prestige: 5,
      ward: mode.startWard,
      ante: 3,
      hand: playerHand,
      reserve: null,
      reservedThisTurn: false,
      tricksWon: 0,
      peakChain: 0,
      stakesBanked: 0,
    },
    rival: {
      prestige: 5,
      ward: mode.startWard,
      ante: 3,
      hand: rivalHand,
      telegraphIndex,
      tricksWon: 0,
    },
    deck,
    discard: [],
    lastClash: null,
    log: [
      `Table set vs ${rival.name}. Trump opens on ${trumpSuit.toUpperCase()}.`,
    ],
  };
}

function pickInitialTelegraph(hand, trumpSuit, rival) {
  let bestIdx = 0;
  let bestScore = -999;
  hand.forEach((card, idx) => {
    let score = card.rank;
    if (card.suit === trumpSuit) score += 3;
    if (card.suit === rival.favoredSuit) score += 1.5;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function replenishDeck(state) {
  if (state.deck.length >= 2 || state.discard.length < 4) return;
  const recycled = state.discard.splice(0, state.discard.length);
  const rng = createRng((state.seed + state.turn * 7919) >>> 0);
  for (let i = recycled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [recycled[i], recycled[j]] = [recycled[j], recycled[i]];
  }
  state.deck.push(...recycled);
}

/** Stash a hand card into Reserve or swap Reserve with a hand card (once per turn). */
export function toggleReserveSlot(state, handIndex = 0) {
  if (state.phase !== 'playing') return { ok: false, reason: 'Match ended' };
  if (state.player.reservedThisTurn) {
    return { ok: false, reason: 'Reserve already used this turn' };
  }
  if (handIndex < 0 || handIndex >= state.player.hand.length) {
    return { ok: false, reason: 'Select a card to hold' };
  }

  const chosen = state.player.hand[handIndex];
  if (state.player.reserve === null) {
    state.player.hand.splice(handIndex, 1);
    state.player.reserve = chosen;
    replenishDeck(state);
    if (state.deck.length > 0 && state.player.hand.length < HAND_SIZE) {
      state.player.hand.push(state.deck.shift());
    }
    state.player.reservedThisTurn = true;
    state.log.unshift(`Held ${chosen.title} (${chosen.suit.toUpperCase()} ${chosen.rank}) in Reserve.`);
  } else {
    const prev = state.player.reserve;
    state.player.reserve = chosen;
    state.player.hand[handIndex] = prev;
    state.player.reservedThisTurn = true;
    state.log.unshift(`Swapped Reserve: brought ${prev.title} back to hand.`);
  }
  if (state.log.length > 6) state.log.length = 6;
  return { ok: true };
}

/** Toggle Double-Stakes Gambit (costs 1 Ante on clash for x2 Prestige swing). */
export function toggleDoubleStakes(state) {
  if (state.phase !== 'playing') return false;
  if (!state.doubleStakes && state.player.ante < 1) {
    return false;
  }
  state.doubleStakes = !state.doubleStakes;
  return state.doubleStakes;
}

/** Preview exact tactical breakdown for a candidate player card against Rival's telegraphed play. */
export function evaluateCardPreview(state, card, bankStakes = state.bankStakes) {
  const rivalCard = state.rival.hand[state.rival.telegraphIndex] ?? state.rival.hand[0];
  const anteReserve = state.doubleStakes ? 1 : 0;
  const availableAnte = Math.max(0, state.player.ante - anteReserve);
  const canForge = !bankStakes && availableAnte >= card.cost;

  let playerPower = card.rank;
  const notes = [];

  if (card.suit === state.trumpSuit) {
    playerPower += state.trumpBonus;
    notes.push(`Trump +${state.trumpBonus}`);
  }
  if (state.lastTrickSuit && card.suit === state.lastTrickSuit) {
    const chainAdd = Math.min(4, state.chainCount + 1);
    playerPower += chainAdd;
    notes.push(`Chain +${chainAdd}`);
  }
  if (canForge) {
    if (card.keyword === 'TRUMP' && card.suit === state.trumpSuit) {
      playerPower += 2;
      notes.push('Resonance +2');
    } else if (card.keyword === 'ECHO' && state.lastTrickSuit === card.suit) {
      const echoBonus = Math.ceil(card.rank / 2);
      playerPower += echoBonus;
      notes.push(`Echo +${echoBonus}`);
    } else if (card.keyword === 'WARD') {
      notes.push('Ward +3');
    } else if (card.keyword === 'SIPHON') {
      notes.push('Siphon 2');
    } else if (card.keyword === 'OVERTURN') {
      notes.push('Shifts Trump');
    }
  } else if (bankStakes) {
    notes.push('Bank +1 Ante · +2 Win');
  } else {
    notes.push('Base Play');
  }

  if (state.doubleStakes) {
    notes.push('2x Gambit');
  }

  let rivalPower = rivalCard ? rivalCard.rank : 0;
  if (rivalCard && rivalCard.suit === state.trumpSuit) {
    rivalPower += state.trumpBonus;
  }
  if (rivalCard && state.rival.ante >= rivalCard.cost) {
    if (rivalCard.keyword === 'TRUMP' && rivalCard.suit === state.trumpSuit) {
      rivalPower += 2;
    } else if (rivalCard.keyword === 'ECHO' && rivalCard.suit === state.trumpSuit) {
      rivalPower += Math.ceil(rivalCard.rank / 2);
    }
  }

  return {
    playerPower,
    rivalPower,
    delta: playerPower - rivalPower,
    canForge,
    effectiveCost: canForge ? card.cost : 0,
    notes,
  };
}

/** Build a concise tactical HTML string for the hovered card preview bar. */
export function formatPreviewLine(state, card) {
  const preview = evaluateCardPreview(state, card);
  const outcomeTag =
    preview.delta > 0
      ? `<span class="pv-win">WIN +${preview.delta}</span>`
      : preview.delta < 0
        ? `<span class="pv-loss">TRAIL ${preview.delta}</span>`
        : '<span class="pv-tie">EVEN</span>';
  const noteStr = preview.notes.length ? preview.notes.join(' · ') : 'Base Clash';
  return `<b>${card.title}</b> (${preview.playerPower} vs ${preview.rivalPower} PWR · ${outcomeTag}) · ${noteStr}`;
}

/** Apply damage against Ward first, then Prestige. */
function applyPrestigeHit(target, rawAmount) {
  let remaining = Math.max(0, rawAmount);
  const absorbed = Math.min(target.ward, remaining);
  target.ward -= absorbed;
  remaining -= absorbed;
  target.prestige = Math.max(0, target.prestige - remaining);
  return { absorbed, drained: remaining };
}

/** Resolve one full trick between Player's chosen card index and Rival's telegraphed card. */
export function resolveTrick(state, playerCardIndex, chooseNextTelegraph) {
  if (state.phase !== 'playing') return state;
  if (playerCardIndex < 0 || playerCardIndex >= state.player.hand.length) return state;

  const pCard = state.player.hand.splice(playerCardIndex, 1)[0];
  const rIdx = Math.min(state.rival.telegraphIndex, state.rival.hand.length - 1);
  const rCard = state.rival.hand.splice(rIdx, 1)[0];

  const prevTrump = state.trumpSuit;
  const doubled = state.doubleStakes && state.player.ante >= 1;
  if (doubled) {
    state.player.ante -= 1;
  }

  const pForcingBank = state.bankStakes || state.player.ante < pCard.cost;
  const pForged = !pForcingBank;

  if (pForged) {
    state.player.ante -= pCard.cost;
  } else {
    state.player.ante = Math.min(state.maxAnte, state.player.ante + 1);
    state.player.stakesBanked += 1;
  }

  const rForged = state.rival.ante >= rCard.cost;
  if (rForged) {
    state.rival.ante -= rCard.cost;
  } else {
    state.rival.ante = Math.min(state.maxAnte, state.rival.ante + 1);
  }

  // Pre-clash Ward triggers
  if (pForged && pCard.keyword === 'WARD') {
    state.player.ward = Math.min(12, state.player.ward + 3);
  }
  if (rForged && rCard.keyword === 'WARD') {
    state.rival.ward = Math.min(12, state.rival.ward + 3);
  }

  // Compute clash powers
  let pPower = pCard.rank;
  let rPower = rCard.rank;
  const pTags = [`Rank ${pCard.rank}`];
  const rTags = [`Rank ${rCard.rank}`];

  if (pCard.suit === prevTrump) {
    pPower += state.trumpBonus;
    pTags.push(`Trump +${state.trumpBonus}`);
  }
  if (rCard.suit === prevTrump) {
    rPower += state.trumpBonus;
    rTags.push(`Trump +${state.trumpBonus}`);
  }

  // Synergy Chain check for player
  let nextChain = 1;
  if (state.lastTrickSuit === pCard.suit) {
    nextChain = Math.min(4, state.chainCount + 1);
    pPower += nextChain;
    pTags.push(`Chain x${nextChain}`);
  }
  state.chainCount = nextChain;
  state.player.peakChain = Math.max(state.player.peakChain, nextChain);
  state.lastTrickSuit = pCard.suit;

  if (pForged) {
    if (pCard.keyword === 'TRUMP' && pCard.suit === prevTrump) {
      pPower += 2;
      pTags.push('Resonance +2');
    } else if (pCard.keyword === 'ECHO' && nextChain >= 2) {
      const echo = Math.ceil(pCard.rank / 2);
      pPower += echo;
      pTags.push(`Echo +${echo}`);
    }
  } else if (state.bankStakes) {
    pTags.push('Banked Stakes');
  }

  if (doubled) {
    pTags.push('2x Gambit');
  }

  if (rForged) {
    if (rCard.keyword === 'TRUMP' && rCard.suit === prevTrump) {
      rPower += 2;
      rTags.push('Resonance +2');
    } else if (rCard.keyword === 'ECHO' && rCard.suit === prevTrump) {
      const echo = Math.ceil(rCard.rank / 2);
      rPower += echo;
      rTags.push(`Echo +${echo}`);
    }
  }

  // Siphon triggers
  if (pForged && pCard.keyword === 'SIPHON') {
    applyPrestigeHit(state.rival, 2);
    state.player.ante = Math.min(state.maxAnte, state.player.ante + 1);
    pTags.push('Siphon 2');
  }
  if (rForged && rCard.keyword === 'SIPHON') {
    applyPrestigeHit(state.player, 2);
    state.rival.ante = Math.min(state.maxAnte, state.rival.ante + 1);
    rTags.push('Siphon 2');
  }

  // Trick outcome
  const diff = pPower - rPower;
  let winner = 'tie';
  let prestigeSwing = 0;

  if (diff > 0) {
    winner = 'player';
    const baseGain = 3 + Math.min(4, Math.floor(diff / 2));
    const stakesBonus = state.bankStakes ? 2 : 0;
    const chainBonus = nextChain >= 2 ? 1 : 0;
    prestigeSwing = (baseGain + stakesBonus + chainBonus) * (doubled ? 2 : 1);
    state.player.prestige += prestigeSwing;
    state.player.tricksWon += 1;
    if (diff >= 5) applyPrestigeHit(state.rival, 1);
  } else if (diff < 0) {
    winner = 'rival';
    const absDiff = Math.abs(diff);
    const baseGain = 3 + Math.min(4, Math.floor(absDiff / 2));
    prestigeSwing = baseGain + (doubled ? 2 : 0);
    state.rival.prestige += prestigeSwing;
    state.rival.tricksWon += 1;
    if (absDiff >= 5) applyPrestigeHit(state.player, 1);
  } else {
    state.player.prestige += 1;
    state.rival.prestige += 1;
    prestigeSwing = 1;
  }

  // Overturn shifts Trump for next trick
  let trumpShifted = false;
  if (pForged && pCard.keyword === 'OVERTURN' && pCard.suit !== state.trumpSuit) {
    state.trumpSuit = pCard.suit;
    trumpShifted = true;
  } else if (rForged && rCard.keyword === 'OVERTURN' && rCard.suit !== state.trumpSuit) {
    state.trumpSuit = rCard.suit;
    trumpShifted = true;
  }

  state.discard.push(pCard, rCard);
  replenishDeck(state);

  if (state.deck.length > 0 && state.player.hand.length < HAND_SIZE) {
    state.player.hand.push(state.deck.shift());
  }
  if (state.deck.length > 0 && state.rival.hand.length < HAND_SIZE) {
    state.rival.hand.push(state.deck.shift());
  }

  state.player.ante = Math.min(state.maxAnte, state.player.ante + 1);
  state.rival.ante = Math.min(state.maxAnte, state.rival.ante + 1);
  state.player.reservedThisTurn = false;
  state.doubleStakes = false;

  const summary =
    winner === 'player'
      ? `You won Trick ${state.turn} (+${prestigeSwing} Prestige)`
      : winner === 'rival'
        ? `${getRivalConfig(state.rivalId).name} took Trick ${state.turn} (+${prestigeSwing})`
        : `Trick ${state.turn} tied (+1 each)`;

  state.lastClash = {
    turn: state.turn,
    playerCard: pCard,
    rivalCard: rCard,
    playerPower: pPower,
    rivalPower: rPower,
    playerTags: pTags,
    rivalTags: rTags,
    winner,
    prestigeSwing,
    doubled,
    trumpShifted,
    nextTrump: state.trumpSuit,
    summary,
  };

  state.log.unshift(summary + (trumpShifted ? ` · Trump → ${state.trumpSuit.toUpperCase()}!` : '.'));
  if (state.log.length > 6) state.log.length = 6;

  // Check end conditions
  if (state.player.prestige >= state.targetPrestige && state.player.prestige >= state.rival.prestige) {
    state.phase = 'victory';
  } else if (state.rival.prestige >= state.targetPrestige && state.rival.prestige > state.player.prestige) {
    state.phase = 'defeat';
  } else if (state.player.prestige <= 0) {
    state.phase = 'defeat';
  } else if (state.rival.prestige <= 0) {
    state.phase = 'victory';
  } else if (state.player.hand.length === 0 || state.rival.hand.length === 0) {
    state.phase = state.player.prestige >= state.rival.prestige ? 'victory' : 'defeat';
  } else {
    state.turn += 1;
    state.rival.telegraphIndex = chooseNextTelegraph(state);
  }

  return state;
}
