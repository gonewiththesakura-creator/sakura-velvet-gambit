/**
 * Velvet Gambit — Entry controller wiring state, Relics, Reserve, Double Stakes, audio, and FX.
 */

import { MODES, RIVALS, SUITS } from './cards.js';
import { chooseRivalTelegraph } from './ai.js';
import { soundEngine } from './audio.js';
import { RELICS } from './relics.js';
import { TableFxRenderer } from './renderer.js';
import {
  createMatch,
  formatPreviewLine,
  resolveTrick,
  toggleDoubleStakes,
  toggleReserveSlot,
} from './rules.js';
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
  selectedRelicId: RELICS[0].id,
  match: createMatch({ seed: forcedSeed }),
  hoveredIndex: null,
  showRules: false,
  muted: false,
};

function draw() {
  renderApp(root, uiState);
}

function startNewDuel(
  rivalId = uiState.selectedRivalId,
  modeId = uiState.selectedModeId,
  relicId = uiState.selectedRelicId,
) {
  uiState.selectedRivalId = rivalId;
  uiState.selectedModeId = modeId;
  uiState.selectedRelicId = relicId;
  uiState.match = createMatch({ rivalId, modeId, relicId, seed: forcedSeed });
  uiState.screen = 'table';
  uiState.hoveredIndex = null;
  uiState.showRules = false;
  fx.clearAll();
  soundEngine.playCardFlick();
  fx.burst(0.5, 0.5, '#f6c453', 18);
  draw();
}

function playHandCard(index) {
  if (uiState.screen !== 'table' || uiState.match.phase !== 'playing') return;
  if (index < 0 || index >= uiState.match.player.hand.length) return;

  soundEngine.playCardFlick();
  resolveTrick(uiState.match, index, chooseRivalTelegraph);

  const clash = uiState.match.lastClash;
  if (clash) {
    const suitColor = SUITS[clash.playerCard.suit]?.color ?? '#f6c453';
    fx.burst(0.5, 0.44, suitColor, clash.winner === 'player' ? 26 : 14);
    if (clash.winner === 'player') {
      soundEngine.playClash(true);
    } else if (clash.winner === 'rival') {
      soundEngine.playClash(false);
    } else {
      soundEngine.playChipClink(620);
    }
  }

  if (uiState.match.phase === 'victory') {
    soundEngine.playVictory();
    fx.burst(0.15, 0.3, '#f6c453', 42, true);
    fx.burst(0.85, 0.3, '#34d399', 42, true);
    fx.burst(0.2, 0.62, '#38bdf8', 30, true);
    fx.burst(0.8, 0.62, '#f6c453', 30, true);
  } else if (uiState.match.phase === 'defeat') {
    soundEngine.playDefeat();
    fx.clearAll();
  }

  uiState.hoveredIndex = null;
  draw();
}

function triggerReserve() {
  if (uiState.screen !== 'table' || uiState.match.phase !== 'playing') return;
  const idx = uiState.hoveredIndex !== null ? uiState.hoveredIndex : 0;
  const res = toggleReserveSlot(uiState.match, idx);
  if (res.ok) {
    soundEngine.playCardFlick();
    fx.burst(0.18, 0.78, '#38bdf8', 14);
    draw();
  }
}

function triggerDoubleStakes() {
  if (uiState.screen !== 'table' || uiState.match.phase !== 'playing') return;
  toggleDoubleStakes(uiState.match);
  soundEngine.playChipClink(uiState.match.doubleStakes ? 1040 : 720);
  draw();
}

root.addEventListener('click', (event) => {
  const target = event.target.closest(
    '[data-action], [data-select-rival], [data-select-mode], [data-select-relic], [data-card-index]',
  );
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

  if (target.dataset.selectRelic) {
    uiState.selectedRelicId = target.dataset.selectRelic;
    soundEngine.playChipClink(920);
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
    startNewDuel(uiState.selectedRivalId, uiState.selectedModeId, uiState.selectedRelicId);
  } else if (action === 'next-rival') {
    const idx = RIVALS.findIndex((r) => r.id === uiState.selectedRivalId);
    const next = RIVALS[(idx + 1) % RIVALS.length];
    startNewDuel(next.id, uiState.selectedModeId, uiState.selectedRelicId);
  } else if (action === 'to-title') {
    uiState.screen = 'title';
    uiState.showRules = false;
    draw();
  } else if (action === 'hold-reserve') {
    triggerReserve();
  } else if (action === 'toggle-double') {
    triggerDoubleStakes();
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
    } else if (key === 'e') {
      triggerReserve();
    } else if (key === 'd') {
      triggerDoubleStakes();
    } else if (key === 'q') {
      uiState.match.bankStakes = !uiState.match.bankStakes;
      soundEngine.playChipClink(uiState.match.bankStakes ? 660 : 940);
      draw();
    } else if (key === 'r') {
      startNewDuel(uiState.selectedRivalId, uiState.selectedModeId, uiState.selectedRelicId);
    }
  }
});

window.__velvetGambit = {
  getState: () => uiState,
};

draw();
