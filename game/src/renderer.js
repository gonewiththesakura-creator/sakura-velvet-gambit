/**
 * Velvet Gambit — Canvas particle/spark FX overlay and spring-animated card visual helpers.
 */

import { KEYWORDS, SUITS } from './cards.js';

/** Crisp procedural SVG emblem for each suit, recognizable at thumbnail scale. */
export function suitEmblemSvg(suitId, size = 24, className = '') {
  const s = SUITS[suitId] ?? SUITS.solis;
  const cls = className ? ` class="${className}"` : '';
  if (s.emblem === 'sun') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="6.5" fill="${s.color}" stroke="${s.deep}" stroke-width="1.6"/>
      <path d="M16 2 L18.4 7.5 L13.6 7.5 Z M16 30 L18.4 24.5 L13.6 24.5 Z M2 16 L7.5 13.6 L7.5 18.4 Z M30 16 L24.5 13.6 L24.5 18.4 Z
               M6.1 6.1 L10.8 8.9 L8.9 10.8 Z M25.9 25.9 L21.2 23.1 L23.1 21.2 Z M25.9 6.1 L23.1 10.8 L21.2 8.9 Z M6.1 25.9 L8.9 21.2 L10.8 23.1 Z"
            fill="${s.color}"/>
    </svg>`;
  }
  if (s.emblem === 'chalice') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 5 H24 L22 14 C21.2 17.5 18.8 19.6 16 20 C13.2 19.6 10.8 17.5 10 14 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
      <rect x="14.2" y="19.5" width="3.6" height="6" fill="${s.color}"/>
      <path d="M10 26.5 H22 L20.5 24 H11.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.2"/>
      <circle cx="16" cy="11.5" r="2.2" fill="#e0f2fe"/>
    </svg>`;
  }
  if (s.emblem === 'briar') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3 L21.5 11.5 L28 16 L21.5 20.5 L16 29 L10.5 20.5 L4 16 L10.5 11.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.6"/>
      <path d="M16 8.5 L19.5 16 L16 23.5 L12.5 16 Z" fill="#ffe4e6"/>
    </svg>`;
  }
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M21 5.5 A11 11 0 1 0 26.5 22.5 A8.5 8.5 0 1 1 21 5.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
    <polygon points="22.5,9.5 23.7,12.2 26.5,12.5 24.3,14.3 25,17 22.5,15.5 20,17 20.7,14.3 18.5,12.5 21.3,12.2" fill="#f3e8ff"/>
  </svg>`;
}

/** Custom centerpiece geometric illustration for each card face. */
export function cardCenterArtworkSvg(card) {
  const s = SUITS[card.suit] ?? SUITS.solis;
  const rings = card.rank >= 7 ? `<circle cx="48" cy="48" r="36" fill="none" stroke="${s.color}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="4 3"/>` : '';
  const crown = card.rank >= 9
    ? `<polygon points="34,16 40,8 48,14 56,8 62,16" fill="${s.color}" stroke="${s.deep}" stroke-width="1.2"/>`
    : '';
  return `<svg class="card-art-svg" viewBox="0 0 96 96" aria-hidden="true">
    <defs>
      <radialGradient id="g-${card.uid}" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${s.color}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${s.color}" stop-opacity="0.03"/>
      </radialGradient>
    </defs>
    <circle cx="48" cy="48" r="40" fill="url(#g-${card.uid})" stroke="${s.color}" stroke-opacity="0.5" stroke-width="1.4"/>
    ${rings}
    <polygon points="48,12 84,48 48,84 12,48" fill="none" stroke="${s.deep}" stroke-opacity="0.28" stroke-width="1.2"/>
    ${crown}
    <g transform="translate(26, 26) scale(1.375)">
      ${suitInnerPaths(card.suit, s)}
    </g>
  </svg>`;
}

function suitInnerPaths(suitId, s) {
  if (suitId === 'solis') {
    return `<circle cx="16" cy="16" r="7" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
      <path d="M16 1.5 L18.5 7.5 L13.5 7.5 Z M16 30.5 L18.5 24.5 L13.5 24.5 Z M1.5 16 L7.5 13.5 L7.5 18.5 Z M30.5 16 L24.5 13.5 L24.5 18.5 Z
               M5.5 5.5 L10.8 8.8 L8.8 10.8 Z M26.5 26.5 L21.2 23.2 L23.2 21.2 Z M26.5 5.5 L23.2 10.8 L21.2 8.8 Z M5.5 26.5 L8.8 21.2 L10.8 23.2 Z"
            fill="${s.color}"/>`;
  }
  if (suitId === 'chalice') {
    return `<path d="M7.5 5 H24.5 L22 14.5 C21 18 18.8 20 16 20.5 C13.2 20 11 18 10 14.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
      <rect x="14.2" y="20" width="3.6" height="5.5" fill="${s.color}"/>
      <path d="M9.5 27 H22.5 L20.8 24.5 H11.2 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.2"/>
      <circle cx="16" cy="11.5" r="2.4" fill="#e0f2fe"/>`;
  }
  if (suitId === 'briar') {
    return `<path d="M16 2.5 L22 11.5 L28.5 16 L22 20.5 L16 29.5 L10 20.5 L3.5 16 L10 11.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
      <path d="M16 8 L19.8 16 L16 24 L12.2 16 Z" fill="#ffe4e6"/>`;
  }
  return `<path d="M21 5.5 A11 11 0 1 0 26.5 22.5 A8.5 8.5 0 1 1 21 5.5 Z" fill="${s.color}" stroke="${s.deep}" stroke-width="1.5"/>
    <polygon points="22.5,9.5 23.7,12.2 26.5,12.5 24.3,14.3 25,17 22.5,15.5 20,17 20.7,14.3 18.5,12.5 21.3,12.2" fill="#f3e8ff"/>`;
}

/** Build full HTML markup for a playable or showcase card face. */
export function renderCardHtml(card, options = {}) {
  const {
    interactive = false,
    index = 0,
    isTrump = false,
    preview = null,
    compact = false,
    badgeLabel = '',
    extraClass = '',
  } = options;

  const s = SUITS[card.suit] ?? SUITS.solis;
  const kw = KEYWORDS[card.keyword] ?? KEYWORDS.TRUMP;
  const tag = interactive ? 'button' : 'div';
  const attrs = interactive
    ? `type="button" data-card-index="${index}" aria-label="${card.title}, ${s.name} rank ${card.rank}, cost ${card.cost}, ${kw.label}"`
    : '';

  const deltaPill = preview
    ? `<span class="card-delta ${preview.delta > 0 ? 'win' : preview.delta < 0 ? 'loss' : 'tie'}">${preview.delta > 0 ? `+${preview.delta} WIN` : preview.delta < 0 ? `${preview.delta} LOSS` : 'TIE'}</span>`
    : '';

  const topRibbon = badgeLabel
    ? `<span class="card-ribbon">${badgeLabel}</span>`
    : isTrump
      ? `<span class="card-ribbon trump">TRUMP</span>`
      : '';

  return `<${tag} class="vg-card suit-${card.suit} ${compact ? 'compact' : ''} ${isTrump ? 'is-trump' : ''} ${extraClass}" style="--suit:${s.color};--suit-deep:${s.deep};--suit-soft:${s.soft}" ${attrs}>
    ${topRibbon}
    ${deltaPill}
    <div class="card-inner">
      <div class="card-top">
        <div class="card-rank-wrap">
          <span class="card-rank">${card.rank}</span>
          ${suitEmblemSvg(card.suit, compact ? 15 : 18, 'corner-suit')}
        </div>
        <div class="card-cost" title="Ante Cost: ${card.cost}">
          <span class="cost-gem"></span>
          <span>${card.cost}</span>
        </div>
      </div>
      <div class="card-art">
        ${cardCenterArtworkSvg(card)}
      </div>
      <div class="card-footer">
        <div class="card-title">${card.title}</div>
        <div class="card-kw" style="--kw:${kw.color}">${kw.label}</div>
      </div>
    </div>
  </${tag}>`;
}

/** Ambient felt motes + celebratory/clash spark particle canvas. */
export class TableFxRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.floaters = [];
    this.motes = [];
    this.rafId = 0;
    this.lastTime = 0;
    this.width = 1280;
    this.height = 720;
    this.initMotes();
  }

  initMotes() {
    this.motes = [];
    for (let i = 0; i < 24; i += 1) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.006 - Math.random() * 0.01,
        alpha: 0.12 + Math.random() * 0.2,
      });
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  burst(normX, normY, color = '#f6c453', count = 24) {
    const cx = this.width * normX;
    const cy = this.height * normY;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 180;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 2 + Math.random() * 3.5,
        life: 0.65 + Math.random() * 0.45,
        maxLife: 1.0,
        color,
      });
    }
  }

  floatText(normX, normY, text, color = '#f6c453') {
    // Keep only one active floater per region so rapid plays never stack text
    this.floaters = this.floaters.filter((f) => Math.abs(f.x - this.width * normX) > 120);
    this.floaters.push({
      x: this.width * normX,
      y: this.height * normY,
      text,
      color,
      life: 1.0,
      maxLife: 1.0,
    });
  }

  clearFloaters() {
    this.floaters = [];
  }

  start() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    const tick = (ts) => {
      const dt = Math.min(0.05, (ts - (this.lastTime || ts)) / 1000);
      this.lastTime = ts;
      this.draw(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  draw(dt) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle floating gold dust motes
    for (const m of this.motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      ctx.fillStyle = `rgba(246, 196, 83, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active burst sparks
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 240 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating score callouts
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    for (let i = this.floaters.length - 1; i >= 0; i -= 1) {
      const f = this.floaters[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.floaters.splice(i, 1);
        continue;
      }
      f.y -= 34 * dt;
      ctx.globalAlpha = Math.min(1, f.life / (f.maxLife * 0.45));
      ctx.fillStyle = '#091913';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
