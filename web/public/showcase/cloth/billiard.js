// Shape-adaptive Live Billiard Caustics trace canvas + multi-point spearheads
// Adapts boundary reflections to the active banner cutout (Straight, Swallowtail, Pointed, Arched, Scalloped).
import { cutoutOffset, CUTOUT_TAIL } from './sim.js';

export class BilliardEngine {
  constructor() {
    this.w = 1024;
    this.h = 1280;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    this.ctx = this.canvas.getContext('2d');
    this.cutoutId = 0;
    this.length = 1.14;
    this.fadeTrail = true;
    this.alive = true;
    this.speed = 1.0;
    this.balls = [];
    this.heads = new Float32Array(16); // 4 heads * (u, v, glow, radius)
    this.dirty = true;
    this.reset(0);
  }

  _hemY(u) {
    const hem = this.length - cutoutOffset(Math.max(0, Math.min(1, u)), this.cutoutId, CUTOUT_TAIL);
    return Math.max(0.18, (hem - 0.065) / this.length);
  }

  _boundaryNormal(u) {
    const eps = 0.004;
    const dy = this._hemY(Math.min(1, u + eps)) - this._hemY(Math.max(0, u - eps));
    const du = Math.min(1, u + eps) - Math.max(0, u - eps);
    const nx = dy / Math.max(1e-5, du);
    const ny = -1;
    const len = Math.hypot(nx, ny) || 1;
    return [nx / len, ny / len];
  }

  reset(cutoutId = this.cutoutId) {
    this.cutoutId = cutoutId;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // 4 staggered golden-angle billiard rays weaving silky caustic envelopes
    const seeds = [
      { x: 0.24, y: 0.26, ang: 0.618 },
      { x: 0.76, y: 0.28, ang: 2.385 },
      { x: 0.50, y: 0.18, ang: 1.124 },
      { x: 0.36, y: 0.52, ang: -0.785 },
    ];
    this.balls = seeds.map((s) => ({
      x: s.x,
      y: Math.min(s.y, this._hemY(s.x) - 0.05),
      vx: Math.cos(s.ang) * 0.52,
      vy: Math.sin(s.ang) * 0.52,
    }));

    // Warm up caustic reflections so first frame immediately looks richly woven
    for (let i = 0; i < 260; i++) this._advance(0.016, false);
    this._syncHeads();
    this.dirty = true;
  }

  _advance(dt, allowFade) {
    const ctx = this.ctx;
    if (allowFade && this.fadeTrail) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.008)';
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 1.10;
    ctx.lineCap = 'round';

    const padX = 0.042, padTop = 0.042;
    const substeps = 4;
    const subDt = (dt * this.speed) / substeps;

    for (const b of this.balls) {
      ctx.beginPath();
      ctx.moveTo(b.x * this.w, b.y * this.h);
      for (let s = 0; s < substeps; s++) {
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        if (b.x < padX) { b.x = padX + (padX - b.x); b.vx = Math.abs(b.vx); }
        else if (b.x > 1 - padX) { b.x = (1 - padX) - (b.x - (1 - padX)); b.vx = -Math.abs(b.vx); }

        if (b.y < padTop) { b.y = padTop + (padTop - b.y); b.vy = Math.abs(b.vy); }
        else {
          const maxY = this._hemY(b.x) - 0.005;
          if (b.y > maxY) {
            b.y = maxY - (b.y - maxY) * 0.5;
            const [nx, ny] = this._boundaryNormal(b.x);
            const dot = b.vx * nx + b.vy * ny;
            if (dot < 0) {
              b.vx -= 2 * dot * nx;
              b.vy -= 2 * dot * ny;
            } else {
              b.vy = -Math.abs(b.vy);
            }
          }
        }
        ctx.lineTo(b.x * this.w, b.y * this.h);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _syncHeads() {
    for (let i = 0; i < 4; i++) {
      const b = this.balls[i];
      this.heads[i * 4] = b.x;
      this.heads[i * 4 + 1] = b.y;
      this.heads[i * 4 + 2] = 1.0;
      this.heads[i * 4 + 3] = 0.0046;
    }
  }

  step(dt) {
    if (!this.alive) return;
    this._advance(dt, true);
    this._syncHeads();
    this.dirty = true;
  }
}
