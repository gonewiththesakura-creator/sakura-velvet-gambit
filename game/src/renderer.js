/**
 * Velvet Gambit — Card DOM composer, brass chip stacks, and ambient Canvas spark/confetti FX.
 */

import { cardBackSvg, cardIllustrationSvg, rivalPortraitSvg, suitEmblemSvg } from './art.js';
import { KEYWORDS, SUITS } from './cards.js';
import { relicIconSvg } from './relics.js';

export { cardBackSvg, relicIconSvg, rivalPortraitSvg, suitEmblemSvg };

/** Build full HTML markup for a collectible Velvet Gambit card face with painted art & rules text. */
export function renderCardHtml(card, options = {}) {
  const {
    interactive = false,
    index = 0,
    isTrump = false,
    tactical = null,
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

  const topRibbon = badgeLabel
    ? `<span class="card-ribbon">${badgeLabel}</span>`
    : isTrump
      ? `<span class="card-ribbon trump">TRUMP</span>`
      : '';

  const tacPill =
    tactical && tactical.badgeText
      ? `<span class="card-tac tone-${tactical.badgeTone}">${tactical.badgeText}</span>`
      : '';

  const rulesLine = compact ? '' : `<div class="card-rules">${kw.cardText}</div>`;

  return `<${tag} class="vg-card suit-${card.suit} ${compact ? 'compact' : ''} ${isTrump ? 'is-trump' : ''} ${extraClass}" style="--suit:${s.color};--suit-deep:${s.deep};--suit-soft:${s.soft}" ${attrs}>
    ${topRibbon}
    ${tacPill}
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
      <div class="card-art-window">
        ${cardIllustrationSvg(card)}
      </div>
      <div class="card-footer">
        <div class="card-title">${card.title}</div>
        <div class="card-kw" style="--kw:${kw.color}">${kw.label}</div>
        ${rulesLine}
      </div>
    </div>
  </${tag}>`;
}

/** Stacked brass & emerald chip visual beside Prestige totals. */
export function renderPrestigeChips(score, accent = '#f6c453') {
  const count = Math.max(1, Math.min(6, Math.ceil(score / 5)));
  let chips = '';
  for (let i = 0; i < count; i += 1) {
    chips += `<span class="brass-chip" style="--i:${i};--chip:${accent}"></span>`;
  }
  return `<div class="chip-stack" aria-hidden="true">${chips}</div>`;
}

/** Ambient felt gold dust motes + clash sparks + victory confetti canvas. */
export class TableFxRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.motes = [];
    this.rafId = 0;
    this.lastTime = 0;
    this.width = 1280;
    this.height = 720;
    this.initMotes();
  }

  initMotes() {
    this.motes = [];
    for (let i = 0; i < 20; i += 1) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.006,
        vy: -0.005 - Math.random() * 0.008,
        alpha: 0.1 + Math.random() * 0.16,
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

  clearAll() {
    this.particles = [];
  }

  burst(normX, normY, color = '#f6c453', count = 24, confetti = false) {
    const cx = this.width * normX;
    const cy = this.height * normY;
    const palette = confetti
      ? ['#f6c453', '#34d399', '#38bdf8', '#fde68a', '#fb7185']
      : [color, '#fef3c7'];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = (confetti ? 110 : 70) + Math.random() * 190;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (confetti ? 75 : 28),
        w: confetti ? 4 + Math.random() * 5 : 2 + Math.random() * 3,
        h: confetti ? 3 + Math.random() * 4 : 2 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        life: confetti ? 1.45 + Math.random() * 0.65 : 0.6 + Math.random() * 0.4,
        maxLife: confetti ? 2.1 : 1.0,
        color: palette[i % palette.length],
        confetti,
      });
    }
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

    for (const m of this.motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      ctx.fillStyle = `rgba(246, 196, 83, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += (p.confetti ? 200 : 240) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.45)));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.confetti) {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.w, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
