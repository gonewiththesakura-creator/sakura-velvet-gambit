/**
 * Velvet Gambit — DOM view composer for Title, Duel Table, Victory, and Defeat screens.
 */

import { createCard, KEYWORDS, MODES, RIVALS, SUITS } from './cards.js';
import { evaluateCardPreview, formatPreviewLine, getModeConfig, getRivalConfig } from './rules.js';
import { renderCardHtml, suitEmblemSvg } from './renderer.js';

const SHOWCASE_CARDS = [
  createCard('solis', 9, 99),
  createCard('chalice', 7, 99),
  createCard('briar', 10, 99),
  createCard('nocturne', 8, 99),
];

export function renderApp(root, uiState) {
  const { screen, selectedRivalId, selectedModeId, match, hoveredIndex, showRules, muted } = uiState;

  if (screen === 'title') {
    root.innerHTML = renderTitleScreen(selectedRivalId, selectedModeId, muted);
    return;
  }

  root.innerHTML = `
    <div class="table-shell">
      ${renderTopHud(match, muted)}
      ${renderArena(match)}
      ${renderPlayerZone(match, hoveredIndex)}
      ${match.phase === 'victory' ? renderOutcomeModal(match, true) : ''}
      ${match.phase === 'defeat' ? renderOutcomeModal(match, false) : ''}
      ${showRules ? renderRulesOverlay() : ''}
    </div>
  `;
}

function renderTitleScreen(selectedRivalId, selectedModeId, muted) {
  const rivalCards = RIVALS.map((r) => {
    const active = r.id === selectedRivalId ? 'active' : '';
    return `<button type="button" class="rival-pick ${active}" data-select-rival="${r.id}">
      <div class="rival-pick-head">
        ${suitEmblemSvg(r.favoredSuit, 26)}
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

  const fanCards = SHOWCASE_CARDS.map((card, i) => {
    const angle = (i - 1.5) * 9;
    const lift = Math.abs(i - 1.5) * 10;
    return `<div class="showcase-slot" style="--tilt:${angle}deg;--lift:${lift}px">
      ${renderCardHtml(card, { isTrump: i === 0 })}
    </div>`;
  }).join('');

  return `<div class="title-screen">
    <button type="button" class="hud-icon-btn title-mute" data-action="toggle-mute" title="Toggle Audio (M)">
      ${muted ? 'AUDIO OFF' : 'AUDIO ON'}
    </button>
    <div class="title-hero">
      <div class="title-crest">
        <span class="crest-eyebrow">PARLOR TRICK-AND-FORGE CARD DUEL</span>
        <h1 class="crest-title">VELVET GAMBIT</h1>
        <p class="crest-sub">Read the Rival's telegraphed play, align Table Trump, and choose when to Forge Skills or Bank Stakes.</p>
      </div>
      <div class="showcase-fan">${fanCards}</div>
    </div>

    <div class="title-controls">
      <div class="selector-group">
        <div class="selector-label">CHOOSE RIVAL</div>
        <div class="rival-grid">${rivalCards}</div>
      </div>
      <div class="selector-group">
        <div class="selector-label">TABLE MODE</div>
        <div class="mode-grid">${modePills}</div>
      </div>
      <div class="title-bottom-bar">
        <div class="rule-pills">
          <span class="rule-pill"><b>Match Trump</b> +4 Clash Power</span>
          <span class="rule-pill"><b>Forge vs Bank (Q)</b> Skill or +2 Stakes</span>
          <span class="rule-pill"><b>Keys 1–5</b> Play Card · Read Intent</span>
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
      return `<div class="card-back" aria-hidden="true"><div class="card-back-crest"></div></div>`;
    })
    .join('');

  return `<header class="top-hud">
    <div class="rival-identity">
      <div class="rival-avatar" style="--accent:${rival.accent}">
        ${suitEmblemSvg(rival.favoredSuit, 32)}
      </div>
      <div class="rival-meta">
        <div class="rival-name">${rival.name}</div>
        <div class="rival-sub">${rival.title} · Turn ${match.turn}</div>
      </div>
      <div class="stat-badges">
        <div class="stat-badge prestige">
          <span class="stat-k">PRESTIGE</span>
          <span class="stat-v">${match.rival.prestige}<em>/${match.targetPrestige}</em></span>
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
  const last = match.lastClash;
  const chainLabel = match.chainCount >= 2 ? `CHAIN x${match.chainCount}` : match.lastTrickSuit ? `LAST: ${SUITS[match.lastTrickSuit].name.toUpperCase()}` : 'CHAIN READY';

  const clashStage = last
    ? `<div class="clash-stage">
        <div class="clash-slot">
          <div class="clash-owner">YOU · <b>${last.playerPower} PWR</b></div>
          ${renderCardHtml(last.playerCard, { compact: true, extraClass: last.winner === 'player' ? 'clash-win' : '' })}
          <div class="clash-tags">${last.playerTags.slice(0, 3).join(' · ')}</div>
        </div>
        <div class="clash-vs">
          <div class="vs-orb">VS</div>
          <div class="clash-banner ${last.winner}">${last.summary}</div>
        </div>
        <div class="clash-slot">
          <div class="clash-owner">RIVAL · <b>${last.rivalPower} PWR</b></div>
          ${renderCardHtml(last.rivalCard, { compact: true, extraClass: last.winner === 'rival' ? 'clash-win' : '' })}
          <div class="clash-tags">${last.rivalTags.slice(0, 3).join(' · ')}</div>
        </div>
      </div>`
    : `<div class="clash-stage empty">
        <div class="empty-socket">YOUR PLAY</div>
        <div class="clash-vs">
          <div class="vs-orb">VS</div>
          <div class="clash-banner">Play a card (1–5) to counter Rival's Intent</div>
        </div>
        <div class="empty-socket">RIVAL INTENT</div>
      </div>`;

  return `<main class="felt-arena">
    <div class="arena-side left">
      <div class="pile-card deck">
        <div class="pile-count">${match.deck.length}</div>
        <div class="pile-label">DECK</div>
      </div>
      <div class="trump-medallion" style="--suit:${trump.color};--suit-deep:${trump.deep}">
        ${suitEmblemSvg(trump.id, 34)}
        <div class="trump-text">
          <span class="trump-k">TABLE TRUMP</span>
          <strong class="trump-v">${trump.name.toUpperCase()} (+${match.trumpBonus})</strong>
        </div>
      </div>
    </div>

    ${clashStage}

    <div class="arena-side right">
      <div class="chain-pill ${match.chainCount >= 2 ? 'hot' : ''}">
        <span>SYNERGY</span>
        <strong>${chainLabel}</strong>
      </div>
      <div class="pile-card discard">
        <div class="pile-count">${match.discard.length}</div>
        <div class="pile-label">DISCARD</div>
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
      const preview = evaluateCardPreview(match, card);
      const offset = i - mid;
      const tilt = offset * 3.8;
      const arch = Math.abs(offset) * 5;
      return `<div class="hand-slot ${hoveredIndex === i ? 'hovered' : ''}" style="--tilt:${tilt}deg;--arch:${arch}px">
        <span class="hotkey-cap">${i + 1}</span>
        ${renderCardHtml(card, {
          interactive: match.phase === 'playing',
          index: i,
          isTrump: card.suit === match.trumpSuit,
          preview,
        })}
      </div>`;
    })
    .join('');

  let previewBar = 'Hover or press 1–5 to inspect clash power vs Rival Intent.';
  if (hoveredIndex !== null && match.player.hand[hoveredIndex]) {
    previewBar = formatPreviewLine(match, match.player.hand[hoveredIndex]);
  }

  return `<section class="player-zone">
    <div class="player-hud">
      <div class="stat-badges">
        <div class="stat-badge prestige hero">
          <span class="stat-k">YOUR PRESTIGE</span>
          <span class="stat-v">${match.player.prestige}<em>/${match.targetPrestige}</em></span>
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

      <button type="button" class="stance-toggle ${match.bankStakes ? 'bank' : 'forge'}" data-action="toggle-stance" title="Switch Stance (Q)">
        <span class="stance-key">Q</span>
        <span class="stance-label">${match.bankStakes ? 'BANK STAKES (+1 Ante · 2x Win)' : 'FORGE SKILL (Use Card Ability)'}</span>
      </button>
    </div>

    <div class="player-hand-fan">
      ${cardsHtml}
    </div>
    <div class="table-footnote">${mode.name} · Seed #${match.seed}</div>
  </section>`;
}

function renderOutcomeModal(match, isVictory) {
  const rival = getRivalConfig(match.rivalId);
  const subtitle = isVictory ? rival.tauntLoss : rival.tauntWin;
  return `<div class="outcome-backdrop ${isVictory ? 'victory' : 'defeat'}" role="dialog" aria-modal="true">
    <div class="outcome-card">
      <div class="outcome-crest">${isVictory ? 'CROWN CLAIMED' : 'STAKES FORFEIT'}</div>
      <h2 class="outcome-title">${isVictory ? 'VICTORY' : 'DEFEAT'}</h2>
      <p class="outcome-quote">“${subtitle}”</p>

      <div class="outcome-scores">
        <div class="score-box player">
          <span>YOUR PRESTIGE</span>
          <strong>${match.player.prestige}</strong>
          <small>Target ${match.targetPrestige}</small>
        </div>
        <div class="score-divider">VS</div>
        <div class="score-box rival">
          <span>${rival.name.toUpperCase()}</span>
          <strong>${match.rival.prestige}</strong>
          <small>Ward ${match.rival.ward}</small>
        </div>
      </div>

      <div class="outcome-stats">
        <div><span>Tricks Won</span><b>${match.player.tricksWon}</b></div>
        <div><span>Peak Chain</span><b>x${Math.max(1, match.player.peakChain)}</b></div>
        <div><span>Stakes Banked</span><b>${match.player.stakesBanked}</b></div>
        <div><span>Turns</span><b>${match.turn}</b></div>
      </div>

      <div class="outcome-actions">
        <button type="button" class="play-duel-btn" data-action="restart">
          ${isVictory ? 'PLAY AGAIN' : 'REMATCH'}
        </button>
        <button type="button" class="secondary-btn" data-action="${isVictory ? 'next-rival' : 'to-title'}">
          ${isVictory ? 'NEXT MATCH' : 'NEW TABLE'}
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
        <li><b>Goal:</b> First player to reach Target Prestige (25 or 30) wins the table.</li>
        <li><b>Read Intent:</b> The Rival reveals one face-up card each turn. Pick one of your 5 cards (click or keys 1–5) to clash against it.</li>
        <li><b>Trump &amp; Chain:</b> Cards matching Table Trump gain +4/+5 power. Matching the previous trick's Suit builds a Synergy Chain (+1 to +4).</li>
        <li><b>Forge vs Bank (Q):</b> Forge spends Ante crystals to trigger your card's Keyword. Bank plays at 0 cost, adds +1 Ante, and awards +2 bonus Prestige if you win the trick.</li>
      </ul>
      <div class="kw-list">${kwRows}</div>
      <button type="button" class="play-duel-btn" data-action="close-rules">BACK TO TABLE</button>
    </div>
  </div>`;
}
