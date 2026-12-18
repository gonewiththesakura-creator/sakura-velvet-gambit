/**
 * Velvet Gambit — Match state, Parlor Relics, Reserve slot, Double Stakes gambit, and trick resolution.
 */

import {
  buildDeck,
  createRng,
  dailySeedNumber,
  MODES,
  RIVALS,
  SUIT_ORDER,
} from './cards.js';
import { getRelicConfig, pickRivalRelic, RELICS } from './relics.js';

export const HAND_SIZE = 5;

export function getModeConfig(modeId) {
  return MODES.find((m) => m.id === modeId) ?? MODES[0];
}

export function getRivalConfig(rivalId) {
  return RIVALS.find((r) => r.id === rivalId) ?? RIVALS[0];
}

/** Create a fresh duel state ready for play. */
export function createMatch({ rivalId = 'vesper', modeId = 'parlor', relicId = RELICS[0].id, seed = null } = {}) {
  const mode = getModeConfig(modeId);
  const rival = getRivalConfig(rivalId);
  const playerRelic = getRelicConfig(relicId);
  const rivalRelic = pickRivalRelic(rival.id);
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
    playerRelicId: playerRelic.id,
    rivalRelicId: rivalRelic.id,
    seed: resolvedSeed,
    targetPrestige: mode.targetPrestige,
    trumpBonus: mode.trumpBonus,
    maxAnte: mode.maxAnte,
    turn: 1,
    trumpSuit,
    lastTrickSuit: null,
    chainCount: 0,
    bankStakes: false,
    doubleStakes: false,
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
      `${playerRelic.name} active · Trump opens on ${trumpSuit.toUpperCase()}.`,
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

  if (state.playerRelicId === 'hourglass') {
    state.player.ward = Math.min(12, state.player.ward + 1);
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

/** Compute strategic tag pill (without auto-solve arithmetic spoilers) for a card in hand. */
export function getCardTacticalTag(state, card) {
  const rivalCard = state.rival.hand[state.rival.telegraphIndex] ?? state.rival.hand[0];
  const anteReserve = state.doubleStakes ? 1 : 0;
  const availableAnte = Math.max(0, state.player.ante - anteReserve);
  const canForge = !state.bankStakes && availableAnte >= card.cost;

  const isTrump = card.suit === state.trumpSuit;
  const isChain = Boolean(state.lastTrickSuit && card.suit === state.lastTrickSuit);
  const notes = [];

  if (isTrump) notes.push(`Trump +${state.trumpBonus}`);
  if (isChain) notes.push(`Chain x${Math.min(4, state.chainCount + 1)}`);
  if (canForge) {
    if (card.keyword === 'TRUMP' && isTrump) notes.push('Resonance +2');
    else if (card.keyword === 'ECHO' && isChain) notes.push(`Echo +${Math.ceil(card.rank / 2)}`);
    else if (card.keyword === 'WARD') notes.push('Ward +3');
    else if (card.keyword === 'SIPHON') notes.push('Siphon Drain');
    else if (card.keyword === 'OVERTURN') notes.push('Shifts Trump');
  } else if (state.bankStakes) {
    notes.push('Bank +1 Ante');
  } else {
    notes.push('Low Ante');
  }

  let badgeText = '';
  let badgeTone = 'neutral';
  if (isTrump && isChain) {
    badgeText = `CHAIN x${Math.min(4, state.chainCount + 1)}`;
    badgeTone = 'chain';
  } else if (isTrump) {
    badgeText = `TRUMP +${state.trumpBonus}`;
    badgeTone = 'trump';
  } else if (isChain) {
    badgeText = `CHAIN x${Math.min(4, state.chainCount + 1)}`;
    badgeTone = 'chain';
  } else if (rivalCard && card.rank > rivalCard.rank && card.suit === rivalCard.suit) {
    badgeText = 'COUNTER';
    badgeTone = 'counter';
  } else if (canForge) {
    badgeText = card.keyword;
    badgeTone = 'forge';
  }

  return {
    badgeText,
    badgeTone,
    canForge,
    notes,
  };
}

/** Build concise tactical HTML string for the hovered card preview bar (no outcome spoilers). */
export function formatPreviewLine(state, card) {
  const tac = getCardTacticalTag(state, card);
  const modeNote = state.doubleStakes ? ' · <b>2x Gambit Active</b>' : '';
  return `<b>${card.title}</b> (Rank ${card.rank} · Cost ${card.cost}) · ${tac.notes.join(' · ')}${modeNote}`;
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

  // Relic: Brass Astrolabe (+2 Ward on Solis Trump)
  if (state.playerRelicId === 'astrolabe' && pCard.suit === 'solis' && prevTrump === 'solis') {
    state.player.ward = Math.min(12, state.player.ward + 2);
  }
  if (state.rivalRelicId === 'astrolabe' && rCard.suit === 'solis' && prevTrump === 'solis') {
    state.rival.ward = Math.min(12, state.rival.ward + 2);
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

  // Relic: Crimson Pendulum (+2 Power when trailing in Prestige)
  if (state.playerRelicId === 'pendulum' && state.player.prestige < state.rival.prestige) {
    pPower += 2;
    pTags.push('Pendulum +2');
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

  // Siphon triggers + Relic: Briar Signet (+1 drain)
  if (pForged && pCard.keyword === 'SIPHON') {
    const drain = 2 + (state.playerRelicId === 'thimble' ? 1 : 0);
    applyPrestigeHit(state.rival, drain);
    state.player.ante = Math.min(state.maxAnte, state.player.ante + 1);
    pTags.push(`Siphon ${drain}`);
  }
  if (rForged && rCard.keyword === 'SIPHON') {
    const drain = 2 + (state.rivalRelicId === 'thimble' ? 1 : 0);
    applyPrestigeHit(state.player, drain);
    state.rival.ante = Math.min(state.maxAnte, state.rival.ante + 1);
    rTags.push(`Siphon ${drain}`);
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
    if (doubled && state.playerRelicId === 'ledger') {
      state.player.ante = Math.min(state.maxAnte, state.player.ante + 1);
    }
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

  // Overturn shifts Trump for next trick + Relic: Lunar Compass (+1 Prestige)
  let trumpShifted = false;
  if (pForged && pCard.keyword === 'OVERTURN' && pCard.suit !== state.trumpSuit) {
    state.trumpSuit = pCard.suit;
    trumpShifted = true;
    if (state.playerRelicId === 'compass') {
      state.player.prestige += 1;
    }
  } else if (rForged && rCard.keyword === 'OVERTURN' && rCard.suit !== state.trumpSuit) {
    state.trumpSuit = rCard.suit;
    trumpShifted = true;
    if (state.rivalRelicId === 'compass') {
      state.rival.prestige += 1;
    }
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
