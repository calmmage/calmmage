// Lightweight 2D Canvas Weather Effects (Leaves, Sakura, Storm + Lightning, Snow, Sand, Tornado, Embers)
// + Surgical Scissor Blade Trail overlay for exact manifold cutting.

export class OverlayFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.weather = 'clear';
    this.particles = [];
    this.bladePoints = []; // { x, y, life }
    this.lightningTimer = 2.4;
    this.lightningBolt = null; // { pts, alpha }
  }

  resize(w, h, dpr) {
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.weather !== 'clear') this._seedWeather();
  }

  setWeather(id) {
    if (this.weather === id) return;
    this.weather = id;
    this.lightningBolt = null;
    this._seedWeather();
  }

  addBladePoint(x, y) {
    this.bladePoints.push({ x, y, life: 1.0 });
    if (this.bladePoints.length > 48) this.bladePoints.shift();
  }

  endBlade() {
    if (this.bladePoints.length) this.bladePoints.push({ break: true, life: 0 });
  }

  _seedWeather() {
    this.particles = [];
    const counts = {
      clear: 0, leaves: 42, sakura: 56, storm: 140,
      snow: 82, sand: 160, tornado: 110, embers: 58,
    };
    const count = counts[this.weather] || 0;
    for (let i = 0; i < count; i++) {
      this.particles.push(this._makeParticle(true));
    }
  }

  _makeParticle(scatter) {
    const w = this.width, h = this.height;
    const x = Math.random() * w;
    const y = scatter ? Math.random() * h : (this.weather === 'embers' ? h + 10 : -12);
    return {
      x, y,
      size: 2 + Math.random() * 5.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3.5,
      speed: 0.6 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random(),
    };
  }

  _spawnLightning() {
    const startX = this.width * (0.2 + Math.random() * 0.6);
    const pts = [[startX, 0]];
    let x = startX, y = 0;
    const steps = 11;
    for (let i = 1; i <= steps; i++) {
      y = (i / steps) * this.height * (0.65 + Math.random() * 0.25);
      x += (Math.random() - 0.5) * 90;
      pts.push([x, y]);
    }
    const branchIdx = 3 + Math.floor(Math.random() * 4);
    const branch = [pts[branchIdx]];
    let bx = pts[branchIdx][0], by = pts[branchIdx][1];
    for (let i = 0; i < 4; i++) {
      bx += (Math.random() > 0.5 ? 1 : -1) * (25 + Math.random() * 40);
      by += 45 + Math.random() * 40;
      branch.push([bx, by]);
    }
    this.lightningBolt = { pts, branch, alpha: 1.0 };
  }

  render(dt, t, windSpeed) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.weather !== 'clear') {
      this._renderWeather(ctx, dt, t, windSpeed);
    }
    this._renderBlade(ctx, dt);
  }

  _renderWeather(ctx, dt, t, windSpeed) {
    const w = this.width, h = this.height;
    const wx = windSpeed * 95;
    const kind = this.weather;

    if (kind === 'storm') {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this._spawnLightning();
        this.lightningTimer = 2.6 + Math.random() * 4.5;
      }
      if (this.lightningBolt) {
        const b = this.lightningBolt;
        ctx.save();
        ctx.fillStyle = `rgba(195,220,255,${b.alpha * 0.12})`;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(225,240,255,${b.alpha * 0.92})`;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = 'rgba(140,190,255,0.85)';
        ctx.shadowBlur = 12;
        const drawPath = (arr) => {
          ctx.beginPath();
          ctx.moveTo(arr[0][0], arr[0][1]);
          for (let i = 1; i < arr.length; i++) ctx.lineTo(arr[i][0], arr[i][1]);
          ctx.stroke();
        };
        drawPath(b.pts);
        ctx.lineWidth = 0.9;
        drawPath(b.branch);
        ctx.restore();
        b.alpha -= dt * 3.8;
        if (b.alpha <= 0) this.lightningBolt = null;
      }
    }

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.angle += p.spin * dt;

      if (kind === 'leaves') {
        p.x += (wx * 0.9 + Math.sin(t * 1.9 + p.phase) * 34) * dt;
        p.y += (52 + p.speed * 44) * dt;
        const colors = ['#c84c28', '#d97a2b', '#a83424', '#e0a23b'];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, 0.55 + 0.45 * Math.cos(t * 2.5 + p.phase));
        ctx.fillStyle = colors[Math.floor(p.hue * colors.length)];
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.9, -p.size * 0.2, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.9, -p.size * 0.2, 0, -p.size);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'sakura') {
        p.x += (wx * 0.75 + Math.sin(t * 2.1 + p.phase) * 28) * dt;
        p.y += (34 + p.speed * 30) * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, 0.5 + 0.5 * Math.sin(t * 3 + p.phase));
        ctx.fillStyle = p.hue > 0.5 ? 'rgba(255,198,214,0.88)' : 'rgba(252,168,195,0.82)';
        const s = p.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s, -s * 0.4, s * 0.7, s, 0, s * 0.55);
        ctx.bezierCurveTo(-s * 0.7, s, -s, -s * 0.4, 0, -s);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'storm') {
        const vx = wx * 1.8 + 45;
        const vy = 480 + p.speed * 260;
        p.x += vx * dt;
        p.y += vy * dt;
        ctx.strokeStyle = 'rgba(185,212,240,0.42)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - vx * 0.022, p.y - vy * 0.022);
        ctx.stroke();
      } else if (kind === 'snow') {
        p.x += (wx * 0.55 + Math.sin(t * 1.4 + p.phase) * 22) * dt;
        p.y += (28 + p.speed * 34) * dt;
        const r = p.size * 0.48;
        ctx.fillStyle = 'rgba(242,248,255,0.82)';
        if (p.hue > 0.72) {
          ctx.strokeStyle = 'rgba(235,245,255,0.78)';
          ctx.lineWidth = 0.85;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.moveTo(-r * 1.3, 0); ctx.lineTo(r * 1.3, 0);
            ctx.stroke();
            ctx.rotate(Math.PI / 3);
          }
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'sand') {
        const dir = windSpeed < 0 ? -1 : 1;
        const vx = dir * (220 + p.speed * 180) + wx * 1.3;
        const vy = 22 + Math.sin(t * 3 + p.phase) * 24;
        p.x += vx * dt;
        p.y += vy * dt;
        ctx.fillStyle = p.hue > 0.5 ? 'rgba(227,206,158,0.68)' : 'rgba(187,161,121,0.58)';
        ctx.fillRect(p.x, p.y, 1.5 + p.size * 0.4, 1.2);
      } else if (kind === 'tornado') {
        const heightFrac = (p.y / h);
        const funnelX = w * 0.5 + Math.sin(t * 0.7) * w * 0.12;
        const radius = (22 + (1 - heightFrac) * Math.min(w, h) * 0.24) * (0.65 + 0.55 * p.hue);
        p.phase += (3.8 + (1 - heightFrac) * 2.5) * dt;
        p.x = funnelX + Math.cos(p.phase) * radius;
        p.y -= (36 + p.speed * 42) * dt;
        if (p.y < -10) p.y = h + 10;
        const depthAlpha = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.strokeStyle = `rgba(196,204,195,${depthAlpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - Math.sin(p.phase) * 9, p.y - 2);
        ctx.stroke();
        continue;
      } else if (kind === 'embers') {
        p.x += (wx * 0.65 + Math.sin(t * 3.1 + p.phase) * 32) * dt;
        p.y -= (48 + p.speed * 68) * dt;
        const glow = 0.55 + 0.45 * Math.sin(t * 8 + p.phase);
        ctx.fillStyle = p.hue > 0.4 ? `rgba(255,136,42,${glow})` : `rgba(255,220,120,${glow})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.1, p.size * 0.34), 0, Math.PI * 2);
        ctx.fill();
      }

      // Wrap bounds cleanly
      if (p.x > w + 24) p.x = -20;
      else if (p.x < -24) p.x = w + 20;
      if (kind === 'embers') {
        if (p.y < -20) { p.y = h + 12; p.x = Math.random() * w; }
      } else if (p.y > h + 24) {
        p.y = -18; p.x = Math.random() * w;
      }
    }
  }

  _renderBlade(ctx, dt) {
    if (!this.bladePoints.length) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < this.bladePoints.length; i++) {
      const a = this.bladePoints[i - 1];
      const b = this.bladePoints[i];
      if (a.break || b.break) continue;
      const alpha = Math.max(0, Math.min(a.life, b.life));
      if (alpha <= 0.01) continue;
      ctx.strokeStyle = `rgba(255, 244, 214, ${alpha * 0.85})`;
      ctx.lineWidth = 1.2 + alpha * 1.4;
      ctx.shadowColor = `rgba(255, 224, 150, ${alpha * 0.7})`;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();

    let write = 0;
    for (let i = 0; i < this.bladePoints.length; i++) {
      const pt = this.bladePoints[i];
      pt.life -= dt * 4.2;
      if (pt.life > 0 || (pt.break && write > 0)) {
        this.bladePoints[write++] = pt;
      }
    }
    this.bladePoints.length = write;
  }
}
