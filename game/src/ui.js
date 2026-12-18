/**
 * Velvet Gambit — DOM view composer for Heroic Title, Parlor Duel Table, and Compact Outcome Banners.
 */

import { createCard, KEYWORDS, MODES, RIVALS, SUIT_ORDER, SUITS } from './cards.js';
import { getRelicConfig, RELICS } from './relics.js';
import { formatPreviewLine, getCardTacticalTag, getModeConfig, getRivalConfig } from './rules.js';
import {
  cardBackSvg,
  relicIconSvg,
  renderCardHtml,
  renderPrestigeChips,
  rivalPortraitSvg,
  suitEmblemSvg,
} from './renderer.js';

const SHOWCASE_CARDS = [
  createCard('solis', 9, 99),
  createCard('chalice', 7, 99),
  createCard('briar', 10, 99),
  createCard('nocturne', 8, 99),
  createCard('solis', 10, 98),
];

export function renderApp(root, uiState) {
  const { screen, selectedRivalId, selectedModeId, selectedRelicId, match, hoveredIndex, showRules, muted } = uiState;

  if (screen === 'title') {
    root.innerHTML = renderTitleScreen(selectedRivalId, selectedModeId, selectedRelicId, muted);
    return;
  }

  root.innerHTML = `
    <div class="table-shell">
      ${renderTopHud(match, muted)}
      ${renderArena(match)}
      ${renderPlayerZone(match, hoveredIndex)}
      ${match.phase === 'victory' ? renderOutcomeBanner(match, true) : ''}
      ${match.phase === 'defeat' ? renderOutcomeBanner(match, false) : ''}
      ${showRules ? renderRulesOverlay() : ''}
    </div>
  `;
}

function renderTitleScreen(selectedRivalId, selectedModeId, selectedRelicId, muted) {
  const rivalCards = RIVALS.map((r) => {
    const active = r.id === selectedRivalId ? 'active' : '';
    return `<button type="button" class="rival-pick ${active}" data-select-rival="${r.id}">
      <div class="rival-pick-head">
        ${rivalPortraitSvg(r.id, 36)}
        <div>
          <div class="rival-pick-name">${r.name}</div>
          <div class="rival-pick-title">${r.title}</div>
        </div>
      </div>
      <div class="rival-pick-bio">${r.bio}</div>
    </button>`;
  }).join('');

  const modePills = MODES.map((m) => {
    const active = m.id === selectedModeId ? 'active' : '';
    return `<button type="button" class="mode-pill ${active}" data-select-mode="${m.id}">
      <strong>${m.name}</strong>
      <span>${m.desc}</span>
    </button>`;
  }).join('');

  const relicPills = RELICS.slice(0, 4).map((rel) => {
    const active = rel.id === selectedRelicId ? 'active' : '';
    return `<button type="button" class="relic-pick ${active}" data-select-relic="${rel.id}" title="${rel.desc}">
      ${relicIconSvg(rel.id, 24)}
      <div class="relic-pick-txt">
        <strong>${rel.name}</strong>
        <span>${rel.short}</span>
      </div>
    </button>`;
  }).join('');

  const mid = (SHOWCASE_CARDS.length - 1) / 2;
  const fanCards = SHOWCASE_CARDS.map((card, i) => {
    const offset = i - mid;
    const angle = offset * 7;
    const lift = Math.abs(offset) * 7;
    return `<div class="showcase-slot" style="--tilt:${angle}deg;--lift:${lift}px">
      ${renderCardHtml(card, { isTrump: i === 2 })}
    </div>`;
  }).join('');

  return `<div class="title-screen">
    <div class="corner-rivets" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
    <button type="button" class="hud-icon-btn title-mute" data-action="toggle-mute" title="Toggle Audio (M)">
      ${muted ? 'AUDIO OFF' : 'AUDIO ON'}
    </button>

    <div class="title-hero">
      <div class="title-crest">
        <span class="crest-eyebrow">VELVET PARLOR · COLLECTIBLE TRICK-AND-FORGE DUEL</span>
        <h1 class="crest-title">VELVET GAMBIT</h1>
        <p class="crest-sub">Read the Rival's Intent, wield Parlor Relics, shift Table Trump, and stake Double Gambits.</p>
      </div>
      <div class="showcase-fan">${fanCards}</div>
    </div>

    <div class="title-controls">
      <div class="controls-row">
        <div class="selector-group">
          <div class="selector-label">CHOOSE RIVAL</div>
          <div class="rival-grid">${rivalCards}</div>
        </div>
      </div>
      <div class="controls-split">
        <div class="selector-group">
          <div class="selector-label">TABLE MODE</div>
          <div class="mode-grid">${modePills}</div>
        </div>
        <div class="selector-group">
          <div class="selector-label">PARLOR RELIC</div>
          <div class="relic-grid">${relicPills}</div>
        </div>
      </div>
      <div class="title-bottom-bar">
        <div class="rule-pills">
          <span class="rule-pill"><b>Match Trump</b> +4 Power</span>
          <span class="rule-pill"><b>Reserve [E]</b> Hold &amp; Swap</span>
          <span class="rule-pill"><b>2x Stakes [D]</b> Double Swing</span>
          <span class="rule-pill"><b>Keys 1–5</b> Play Card</span>
        </div>
        <button type="button" class="play-duel-btn" data-action="start-duel">PLAY DUEL</button>
      </div>
    </div>
  </div>`;
}

function renderTopHud(match, muted) {
  const rival = getRivalConfig(match.rivalId);
  const handHtml = match.rival.hand
    .map((card, idx) => {
      if (idx === match.rival.telegraphIndex) {
        return `<div class="rival-telegraph-slot">
          ${renderCardHtml(card, {
            compact: true,
            isTrump: card.suit === match.trumpSuit,
            badgeLabel: 'INTENT',
            extraClass: 'telegraphed',
          })}
        </div>`;
      }
      return `<div class="card-back-wrap" aria-hidden="true">${cardBackSvg()}</div>`;
    })
    .join('');

  return `<header class="top-hud">
    <div class="rival-identity">
      <div class="rival-avatar" style="--accent:${rival.accent}">
        ${rivalPortraitSvg(rival.id, 44)}
      </div>
      <div class="rival-meta">
        <div class="rival-name">${rival.name}</div>
        <div class="rival-sub">${rival.title} · Round ${match.turn}</div>
      </div>
      <div class="stat-badges">
        <div class="stat-badge prestige">
          <span class="stat-k">PRESTIGE</span>
          <div class="stat-chip-row">
            <span class="stat-v">${match.rival.prestige}<em>/${match.targetPrestige}</em></span>
            ${renderPrestigeChips(match.rival.prestige, rival.accent)}
          </div>
        </div>
        <div class="stat-badge ward">
          <span class="stat-k">WARD</span>
          <span class="stat-v">${match.rival.ward}</span>
        </div>
        <div class="stat-badge ante">
          <span class="stat-k">ANTE</span>
          <span class="stat-v">${match.rival.ante}/${match.maxAnte}</span>
        </div>
      </div>
    </div>

    <div class="rival-hand-wrap">
      <div class="rival-hand">${handHtml}</div>
    </div>

    <div class="hud-actions">
      <button type="button" class="hud-icon-btn" data-action="toggle-rules" title="Rules (?)">?</button>
      <button type="button" class="hud-icon-btn" data-action="toggle-mute" title="Mute (M)">${muted ? 'MUTE' : 'SFX'}</button>
      <button type="button" class="hud-icon-btn" data-action="restart" title="New Deal (R)">R</button>
      <button type="button" class="hud-icon-btn" data-action="to-title" title="Main Table">MENU</button>
    </div>
  </header>`;
}

function renderArena(match) {
  const trump = SUITS[match.trumpSuit] ?? SUITS.solis;
  const pRelic = getRelicConfig(match.playerRelicId);
  const rRelic = getRelicConfig(match.rivalRelicId);
  const last = match.lastClash;
  const chainHot = match.chainCount >= 2;
  const chainText = chainHot
    ? `CHAIN x${match.chainCount} (+${match.chainCount})`
    : match.lastTrickSuit
      ? `LEAD: ${SUITS[match.lastTrickSuit].name.toUpperCase()}`
      : 'CHAIN READY';

  const wheelSuits = SUIT_ORDER.map((sid) => {
    const active = sid === match.trumpSuit ? 'active' : '';
    return `<span class="wheel-pip ${active}" title="${SUITS[sid].name}">${suitEmblemSvg(sid, 16)}</span>`;
  }).join('');

  const energyArc = `<svg class="clash-arc-svg" viewBox="0 0 180 42" aria-hidden="true">
    <path d="M10 28 Q90 4 170 28" fill="none" stroke="#f6c453" stroke-width="2.4" stroke-dasharray="6 4" stroke-opacity="0.88"/>
    <path d="M10 31 Q90 12 170 31" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-opacity="0.78"/>
  </svg>`;

  const arenaStatusStrip = `<div class="arena-status-strip">
    <div class="relic-chip player" title="${pRelic.desc}">
      ${relicIconSvg(pRelic.id, 20)}
      <span><b>YOUR RELIC:</b> ${pRelic.name} (${pRelic.short})</span>
    </div>
    <div class="trick-pips-pill">Round ${match.turn} · Tricks ${match.player.tricksWon}–${match.rival.tricksWon}</div>
    <div class="relic-chip rival" title="${rRelic.desc}">
      ${relicIconSvg(rRelic.id, 20)}
      <span><b>RIVAL:</b> ${rRelic.name}</span>
    </div>
  </div>`;

  const clashStage = last
    ? `<div class="clash-stage ${chainHot ? 'chain-glow' : ''}">
        ${arenaStatusStrip}
        <div class="clash-duel-row">
          <div class="clash-slot">
            <div class="clash-owner">YOU · <b>${last.playerPower} PWR</b></div>
            ${renderCardHtml(last.playerCard, { compact: true, extraClass: last.winner === 'player' ? 'clash-win' : '' })}
            <div class="clash-tags">${last.playerTags.slice(0, 3).join(' · ')}</div>
          </div>
          <div class="clash-vs">
            ${energyArc}
            <div class="vs-orb">VS</div>
            <div class="clash-banner ${last.winner}">${last.summary}</div>
          </div>
          <div class="clash-slot">
            <div class="clash-owner">RIVAL · <b>${last.rivalPower} PWR</b></div>
            ${renderCardHtml(last.rivalCard, { compact: true, extraClass: last.winner === 'rival' ? 'clash-win' : '' })}
            <div class="clash-tags">${last.rivalTags.slice(0, 3).join(' · ')}</div>
          </div>
        </div>
      </div>`
    : `<div class="clash-stage empty">
        ${arenaStatusStrip}
        <div class="clash-duel-row">
          <div class="empty-socket">YOUR PLAY</div>
          <div class="clash-vs">
            ${energyArc}
            <div class="vs-orb">VS</div>
            <div class="clash-banner">Play a card (1–5) to counter Rival Intent</div>
          </div>
          <div class="empty-socket">RIVAL INTENT</div>
        </div>
      </div>`;

  return `<main class="felt-arena">
    <div class="arena-side left">
      <div class="stack-3d deck">
        <div class="stack-deck-back">${cardBackSvg()}</div>
        <div class="stack-meta">
          <div class="pile-count">${match.deck.length}</div>
          <div class="pile-label">DRAW DECK</div>
        </div>
      </div>
      <div class="trump-medallion" style="--suit:${trump.color};--suit-deep:${trump.deep}">
        <div class="trump-main">
          ${suitEmblemSvg(trump.id, 32)}
          <div class="trump-text">
            <span class="trump-k">TABLE TRUMP</span>
            <strong class="trump-v">${trump.name.toUpperCase()} (+${match.trumpBonus})</strong>
          </div>
        </div>
        <div class="resonance-wheel">${wheelSuits}</div>
      </div>
    </div>

    ${clashStage}

    <div class="arena-side right">
      <div class="chain-pill ${chainHot ? 'hot' : ''}">
        <span>SYNERGY</span>
        <strong>${chainText}</strong>
      </div>
      <div class="stack-3d discard">
        <div class="stack-meta">
          <div class="pile-count">${match.discard.length}</div>
          <div class="pile-label">DISCARD PILE</div>
        </div>
      </div>
      <div class="log-feed">
        ${match.log.slice(0, 2).map((line) => `<div class="log-line">${line}</div>`).join('')}
      </div>
    </div>
  </main>`;
}

function renderPlayerZone(match, hoveredIndex) {
  const mode = getModeConfig(match.modeId);
  const crystals = Array.from({ length: match.maxAnte }, (_, i) =>
    `<span class="ante-crystal ${i < match.player.ante ? 'lit' : ''}"></span>`
  ).join('');

  const handCount = match.player.hand.length;
  const mid = (handCount - 1) / 2;

  const cardsHtml = match.player.hand
    .map((card, i) => {
      const tactical = getCardTacticalTag(match, card);
      const offset = i - mid;
      const tilt = offset * 3.2;
      const arch = Math.abs(offset) * 4;
      return `<div class="hand-slot ${hoveredIndex === i ? 'hovered' : ''}" style="--tilt:${tilt}deg;--arch:${arch}px">
        <span class="hotkey-cap">${i + 1}</span>
        ${renderCardHtml(card, {
          interactive: match.phase === 'playing',
          index: i,
          isTrump: card.suit === match.trumpSuit,
          tactical,
        })}
      </div>`;
    })
    .join('');

  const reserveCard = match.player.reserve;
  const reserveHtml = reserveCard
    ? `<button type="button" class="reserve-slot filled ${match.player.reservedThisTurn ? 'locked' : ''}" data-action="hold-reserve" title="Swap Reserve with hovered/first card (E)">
        <span class="reserve-head">RESERVE [E]</span>
        <span class="reserve-card-mini">
          ${suitEmblemSvg(reserveCard.suit, 20)}
          <b>${reserveCard.rank}</b>
          <span>${reserveCard.title}</span>
        </span>
      </button>`
    : `<button type="button" class="reserve-slot empty ${match.player.reservedThisTurn ? 'locked' : ''}" data-action="hold-reserve" title="Stash hovered/first card in Reserve (E)">
        <span class="reserve-head">RESERVE [E]</span>
        <span class="reserve-hint">${match.player.reservedThisTurn ? 'USED THIS TURN' : 'HOLD 1 CARD'}</span>
      </button>`;

  let previewBar = 'Hover or press 1–5 to play · [E] Reserve · [D] Double Stakes · [Q] Forge/Bank';
  if (hoveredIndex !== null && match.player.hand[hoveredIndex]) {
    previewBar = formatPreviewLine(match, match.player.hand[hoveredIndex]);
  }

  return `<section class="player-zone">
    <div class="player-hud">
      <div class="stat-badges">
        <div class="stat-badge prestige hero">
          <span class="stat-k">YOUR PRESTIGE</span>
          <div class="stat-chip-row">
            <span class="stat-v">${match.player.prestige}<em>/${match.targetPrestige}</em></span>
            ${renderPrestigeChips(match.player.prestige, '#f6c453')}
          </div>
        </div>
        <div class="stat-badge ward">
          <span class="stat-k">WARD</span>
          <span class="stat-v">${match.player.ward}</span>
        </div>
        <div class="stat-badge ante">
          <span class="stat-k">ANTE (${match.player.ante}/${match.maxAnte})</span>
          <div class="crystal-row">${crystals}</div>
        </div>
      </div>

      <div class="preview-strip">${previewBar}</div>

      <div class="tactical-toggles">
        <button type="button" class="gambit-toggle ${match.doubleStakes ? 'active' : ''}" data-action="toggle-double" title="Double Stakes Gambit (D): Spend 1 Ante for 2x Prestige">
          <span class="stance-key">D</span>
          <span>${match.doubleStakes ? 'DOUBLE STAKES ON' : '2x STAKES'}</span>
        </button>
        <button type="button" class="stance-toggle ${match.bankStakes ? 'bank' : 'forge'}" data-action="toggle-stance" title="Switch Stance (Q)">
          <span class="stance-key">Q</span>
          <span>${match.bankStakes ? 'BANK STAKES' : 'FORGE SKILL'}</span>
        </button>
      </div>
    </div>

    <div class="player-hand-stage">
      ${reserveHtml}
      <div class="player-hand-fan">
        ${cardsHtml}
      </div>
    </div>
    <div class="table-footnote">${mode.name} · Seed #${match.seed}</div>
  </section>`;
}

/** Compact non-blocking outcome banner over the center Clash Zone so top & bottom hands remain sharp. */
function renderOutcomeBanner(match, isVictory) {
  const rival = getRivalConfig(match.rivalId);
  const subtitle = isVictory ? rival.tauntLoss : rival.tauntWin;
  return `<div class="outcome-backdrop ${isVictory ? 'victory' : 'defeat'}" role="dialog" aria-modal="true">
    <div class="outcome-banner">
      <div class="outcome-top-row">
        <span class="outcome-crest">${isVictory ? 'CROWN CLAIMED' : 'STAKES FORFEIT'}</span>
        <span class="outcome-pill-stats">Tricks ${match.player.tricksWon}–${match.rival.tricksWon} · Peak Chain x${Math.max(1, match.player.peakChain)} · Round ${match.turn}</span>
      </div>

      <div class="outcome-mid-row">
        <div class="score-box player">
          <span>YOU</span>
          <strong>${match.player.prestige}</strong>
        </div>

        <div class="outcome-center-title">
          <h2 class="outcome-title">${isVictory ? 'VICTORY' : 'DEFEAT'}</h2>
          <p class="outcome-quote">“${subtitle}”</p>
        </div>

        <div class="score-box rival">
          <span>${rival.name.toUpperCase()}</span>
          <strong>${match.rival.prestige}</strong>
        </div>
      </div>

      <div class="outcome-actions">
        <button type="button" class="play-duel-btn" data-action="restart">
          ${isVictory ? 'PLAY AGAIN' : 'REMATCH'}
        </button>
        <button type="button" class="secondary-btn" data-action="${isVictory ? 'next-rival' : 'to-title'}">
          ${isVictory ? 'NEXT RIVAL' : 'NEW TABLE'}
        </button>
      </div>
    </div>
  </div>`;
}

function renderRulesOverlay() {
  const kwRows = Object.values(KEYWORDS)
    .map((k) => `<div class="kw-row"><span class="kw-chip" style="--kw:${k.color}">${k.label}</span><span>${k.summary}</span></div>`)
    .join('');

  return `<div class="rules-backdrop" data-action="close-rules">
    <div class="rules-modal" onclick="event.stopPropagation()">
      <h3>How to Play Velvet Gambit</h3>
      <ul>
        <li><b>Goal:</b> First to reach Target Prestige (25 or 30) wins the parlor table.</li>
        <li><b>Read Intent:</b> The Rival reveals one face-up card each turn. Click a card or press <b>1–5</b> to counter.</li>
        <li><b>Reserve [E]:</b> Stash 1 card in Reserve or swap it back into hand once per turn to set up Suit Chains.</li>
        <li><b>Double Stakes [D] &amp; Forge/Bank [Q]:</b> Spend 1 Ante to double Prestige swings (<b>2x</b>), or toggle Forge vs Bank.</li>
      </ul>
      <div class="kw-list">${kwRows}</div>
      <button type="button" class="play-duel-btn" data-action="close-rules">BACK TO TABLE</button>
    </div>
  </div>`;
}
