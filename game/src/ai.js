/**
 * Velvet Gambit — Rival AI decision engine.
 * Chooses the next telegraphed card based on Trump alignment, Rival style, and Ante economy.
 */

import { getRivalConfig } from './rules.js';

export function chooseRivalTelegraph(state) {
  const hand = state.rival.hand;
  if (!hand.length) return 0;

  const rival = getRivalConfig(state.rivalId);
  const gap = state.player.prestige - state.rival.prestige;

  let bestIdx = 0;
  let bestScore = -Infinity;

  for (let i = 0; i < hand.length; i += 1) {
    const card = hand[i];
    let score = card.rank;

    if (card.suit === state.trumpSuit) {
      score += state.trumpBonus * 0.9;
    }
    if (card.suit === rival.favoredSuit) {
      score += 1.6;
    }

    const canPay = state.rival.ante >= card.cost;
    if (canPay) {
      if (card.keyword === 'SIPHON') score += 2.2 * rival.aggression;
      if (card.keyword === 'WARD') score += state.rival.ward < 3 ? 2.4 : 0.8;
      if (card.keyword === 'OVERTURN' && card.suit !== state.trumpSuit) {
        score += 2.6 * rival.skillBias;
      }
      if (card.keyword === 'TRUMP' && card.suit === state.trumpSuit) score += 2.2;
      if (card.keyword === 'ECHO' && card.suit === state.trumpSuit) score += 2.0;
    } else {
      // Conserve high-cost cards unless desperate
      score -= card.cost * 1.4;
    }

    // If trailing, push higher rank plays
    if (gap >= 4) {
      score += card.rank * 0.25;
    }

    // Slight deterministic tie-break using turn & index
    score += ((state.turn + i) % 3) * 0.05;

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx;
}
