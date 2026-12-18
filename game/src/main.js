/**
 * Velvet Gambit — Entry controller wiring state, keyboard/mouse events, audio, and FX.
 */

import { MODES, RIVALS, SUITS } from './cards.js';
import { chooseRivalTelegraph } from './ai.js';
import { soundEngine } from './audio.js';
import { TableFxRenderer } from './renderer.js';
import { createMatch, formatPreviewLine, resolveTrick } from './rules.js';
import { renderApp } from './ui.js';

const root = document.getElementById('app');
const fxCanvas = document.getElementById('fx-canvas');
const fx = new TableFxRenderer(fxCanvas);
fx.start();

const urlParams = new URLSearchParams(window.location.search);
const forcedSeed = urlParams.has('seed') ? Number(urlParams.get('seed')) || 20261218 : null;

const uiState = {
  screen: 'title',
  selectedRivalId: RIVALS[0].id,
  selectedModeId: MODES[0].id,
  match: createMatch({ seed: forcedSeed }),
  hoveredIndex: null,
  showRules: false,
  muted: false,
};

function draw() {
  renderApp(root, uiState);
}

function startNewDuel(rivalId = uiState.selectedRivalId, modeId = uiState.selectedModeId) {
  uiState.selectedRivalId = rivalId;
  uiState.selectedModeId = modeId;
  uiState.match = createMatch({ rivalId, modeId, seed: forcedSeed });
  uiState.screen = 'table';
  uiState.hoveredIndex = null;
  uiState.showRules = false;
  soundEngine.playCardFlick();
  fx.burst(0.5, 0.5, '#f6c453', 18);
  draw();
}

function playHandCard(index) {
  if (uiState.screen !== 'table' || uiState.match.phase !== 'playing') return;
  if (index < 0 || index >= uiState.match.player.hand.length) return;

  const beforeTrump = uiState.match.trumpSuit;
  soundEngine.playCardFlick();
  resolveTrick(uiState.match, index, chooseRivalTelegraph);

  const clash = uiState.match.lastClash;
  if (clash) {
    const suitColor = SUITS[clash.playerCard.suit]?.color ?? '#f6c453';
    fx.burst(0.5, 0.45, suitColor, clash.winner === 'player' ? 28 : 16);
    if (clash.winner === 'player') {
      fx.floatText(0.45, 0.36, `+${clash.prestigeSwing} PRESTIGE`, '#f6c453');
      soundEngine.playClash(true);
    } else if (clash.winner === 'rival') {
      fx.floatText(0.55, 0.36, `RIVAL +${clash.prestigeSwing}`, '#fb7185');
      soundEngine.playClash(false);
    } else {
      fx.floatText(0.5, 0.36, 'TIED +1', '#38bdf8');
      soundEngine.playChipClink(620);
    }
    if (clash.trumpShifted && uiState.match.trumpSuit !== beforeTrump) {
      fx.floatText(0.14, 0.58, `TRUMP: ${uiState.match.trumpSuit.toUpperCase()}`, '#c084fc');
    }
  }

  if (uiState.match.phase === 'victory') {
    fx.clearFloaters();
    soundEngine.playVictory();
    fx.burst(0.25, 0.35, '#f6c453', 32);
    fx.burst(0.75, 0.35, '#34d399', 32);
  } else if (uiState.match.phase === 'defeat') {
    fx.clearFloaters();
    soundEngine.playDefeat();
    fx.burst(0.5, 0.35, '#fb7185', 24);
  }

  uiState.hoveredIndex = null;
  draw();
}

root.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action], [data-select-rival], [data-select-mode], [data-card-index]');
  if (!target) return;

  if (target.dataset.selectRival) {
    uiState.selectedRivalId = target.dataset.selectRival;
    soundEngine.playChipClink(740);
    draw();
    return;
  }

  if (target.dataset.selectMode) {
    uiState.selectedModeId = target.dataset.selectMode;
    soundEngine.playChipClink(820);
    draw();
    return;
  }

  if (target.dataset.cardIndex !== undefined) {
    playHandCard(Number(target.dataset.cardIndex));
    return;
  }

  const action = target.dataset.action;
  if (action === 'start-duel') {
    startNewDuel();
  } else if (action === 'restart') {
    startNewDuel(uiState.selectedRivalId, uiState.selectedModeId);
  } else if (action === 'next-rival') {
    const idx = RIVALS.findIndex((r) => r.id === uiState.selectedRivalId);
    const next = RIVALS[(idx + 1) % RIVALS.length];
    startNewDuel(next.id, uiState.selectedModeId);
  } else if (action === 'to-title') {
    uiState.screen = 'title';
    uiState.showRules = false;
    draw();
  } else if (action === 'toggle-stance') {
    uiState.match.bankStakes = !uiState.match.bankStakes;
    soundEngine.playChipClink(uiState.match.bankStakes ? 660 : 940);
    draw();
  } else if (action === 'toggle-mute') {
    uiState.muted = soundEngine.toggleMute();
    draw();
  } else if (action === 'toggle-rules') {
    uiState.showRules = !uiState.showRules;
    draw();
  } else if (action === 'close-rules') {
    uiState.showRules = false;
    draw();
  }
});

root.addEventListener('mouseover', (event) => {
  const cardEl = event.target.closest('[data-card-index]');
  const nextHover = cardEl ? Number(cardEl.dataset.cardIndex) : null;
  if (nextHover !== uiState.hoveredIndex && uiState.screen === 'table') {
    uiState.hoveredIndex = nextHover;
    const strip = root.querySelector('.preview-strip');
    if (strip && nextHover !== null && uiState.match.player.hand[nextHover]) {
      strip.innerHTML = formatPreviewLine(uiState.match, uiState.match.player.hand[nextHover]);
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') {
    uiState.muted = soundEngine.toggleMute();
    draw();
    return;
  }
  if (key === '?') {
    if (uiState.screen === 'table') {
      uiState.showRules = !uiState.showRules;
      draw();
    }
    return;
  }
  if (uiState.screen === 'title' && key === 'enter') {
    startNewDuel();
    return;
  }
  if (uiState.screen === 'table') {
    if (key >= '1' && key <= '5') {
      playHandCard(Number(key) - 1);
    } else if (key === 'q') {
      uiState.match.bankStakes = !uiState.match.bankStakes;
      soundEngine.playChipClink(uiState.match.bankStakes ? 660 : 940);
      draw();
    } else if (key === 'r') {
      startNewDuel(uiState.selectedRivalId, uiState.selectedModeId);
    }
  }
});

// Expose read-only inspection helper for verification
window.__velvetGambit = {
  getState: () => uiState,
};

draw();
