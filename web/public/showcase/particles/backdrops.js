// Five switchable techy backdrops rendered behind the Lemniscate & Heart particle fields.
(function (global) {
  const BACKDROPS = [
    { id: "blueprint", label: "Blueprint" },
    { id: "radar", label: "Radar" },
    { id: "circuit", label: "Circuit" },
    { id: "oscilloscope", label: "CRT Scope" },
    { id: "vector", label: "Vector Field" },
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildCircuit(w, h) {
    const rng = mulberry32(421337);
    const step = Math.max(28, Math.round(Math.min(w, h) / 16));
    const cols = Math.ceil(w / step) + 1;
    const rows = Math.ceil(h / step) + 1;
    const traces = [];
    for (let i = 0; i < 42; i++) {
      let gx = Math.floor(rng() * cols);
      let gy = Math.floor(rng() * rows);
      const pts = [[gx * step, gy * step]];
      const segs = 3 + Math.floor(rng() * 5);
      let dir = Math.floor(rng() * 4);
      for (let s = 0; s < segs; s++) {
        const len = 1 + Math.floor(rng() * 3);
        const dx = dir === 0 ? len : dir === 2 ? -len : 0;
        const dy = dir === 1 ? len : dir === 3 ? -len : 0;
        gx = Math.max(0, Math.min(cols, gx + dx));
        gy = Math.max(0, Math.min(rows, gy + dy));
        pts.push([gx * step, gy * step]);
        dir = (dir + (rng() > 0.5 ? 1 : 3)) % 4;
      }
      traces.push({
        pts,
        speed: 0.22 + rng() * 0.45,
        phase: rng(),
        accent: rng() > 0.72,
      });
    }
    return { w, h, step, traces };
  }

  function tracePointAt(pts, u) {
    let total = 0;
    const lens = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      lens.push(l);
      total += l;
    }
    if (total <= 0) return pts[0];
    let target = u * total;
    for (let i = 0; i < lens.length; i++) {
      if (target <= lens[i] || i === lens.length - 1) {
        const f = lens[i] > 0 ? target / lens[i] : 0;
        return [
          pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
          pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
        ];
      }
      target -= lens[i];
    }
    return pts[pts.length - 1];
  }

  function drawBlueprint(ctx, w, h, t, pointer, shape) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    g.addColorStop(0, "#0b172c");
    g.addColorStop(1, "#050a14");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const minor = Math.max(24, Math.round(Math.min(w, h) / 18));
    const major = minor * 4;
    const cx = w * 0.5;
    const cy = h * 0.5;

    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(74, 158, 255, 0.065)";
    ctx.beginPath();
    for (let x = cx % minor; x < w; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = cy % minor; y < h; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(86, 178, 255, 0.15)";
    ctx.beginPath();
    for (let x = cx % major; x < w; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = cy % major; y < h; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Central axes + subtle tick marks
    ctx.strokeStyle = "rgba(110, 200, 255, 0.22)";
    ctx.beginPath();
    ctx.moveTo(0, cy + 0.5);
    ctx.lineTo(w, cy + 0.5);
    ctx.moveTo(cx + 0.5, 0);
    ctx.lineTo(cx + 0.5, h);
    ctx.stroke();

    // Corner brackets & telemetry
    const pad = 16;
    const b = 12;
    ctx.strokeStyle = "rgba(110, 200, 255, 0.4)";
    ctx.beginPath();
    ctx.moveTo(pad, pad + b); ctx.lineTo(pad, pad); ctx.lineTo(pad + b, pad);
    ctx.moveTo(w - pad - b, pad); ctx.lineTo(w - pad, pad); ctx.lineTo(w - pad, pad + b);
    ctx.moveTo(pad, h - pad - b); ctx.lineTo(pad, h - pad); ctx.lineTo(pad + b, h - pad);
    ctx.moveTo(w - pad - b, h - pad); ctx.lineTo(w - pad, h - pad); ctx.lineTo(w - pad, h - pad - b);
    ctx.stroke();

    ctx.fillStyle = "rgba(130, 205, 255, 0.45)";
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`FIELD // ${shape.toUpperCase()}`, pad + 8, pad + 14);
    const px = pointer.active ? (pointer.x - cx).toFixed(0) : "0";
    const py = pointer.active ? (cy - pointer.y).toFixed(0) : "0";
    ctx.fillText(`X:${px}  Y:${py}  T:${t.toFixed(1)}s`, pad + 8, h - pad - 8);

    if (pointer.active) {
      ctx.strokeStyle = "rgba(120, 215, 255, 0.2)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pointer.x + 0.5, 0); ctx.lineTo(pointer.x + 0.5, h);
      ctx.moveTo(0, pointer.y + 0.5); ctx.lineTo(w, pointer.y + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawRadar(ctx, w, h, t, pointer) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(cx, cy);

    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR * 0.85);
    g.addColorStop(0, "#081c1a");
    g.addColorStop(1, "#03090a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const rings = 6;
    const baseR = Math.min(w, h) * 0.45;
    ctx.lineWidth = 1;
    for (let i = 1; i <= rings; i++) {
      ctx.strokeStyle = i === rings ? "rgba(56, 232, 198, 0.24)" : "rgba(56, 232, 198, 0.11)";
      ctx.beginPath();
      ctx.arc(cx, cy, (baseR * i) / rings, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(56, 232, 198, 0.09)";
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * baseR, cy + Math.sin(ang) * baseR);
      ctx.stroke();
    }

    // Rotating radar sweep wedge
    const sweep = (t * 0.75) % (Math.PI * 2);
    const steps = 18;
    const arcLen = 0.55;
    for (let i = 0; i < steps; i++) {
      const a0 = sweep - (arcLen * (i + 1)) / steps;
      const a1 = sweep - (arcLen * i) / steps;
      ctx.fillStyle = `rgba(56, 232, 198, ${(0.11 * (1 - i / steps)).toFixed(4)})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, baseR, a0, a1);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(110, 255, 224, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweep) * baseR, cy + Math.sin(sweep) * baseR);
    ctx.stroke();

    if (pointer.active) {
      const d = Math.hypot(pointer.x - cx, pointer.y - cy);
      ctx.strokeStyle = "rgba(110, 255, 224, 0.22)";
      ctx.beginPath();
      ctx.arc(cx, cy, d, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  let circuitCache = null;
  function drawCircuit(ctx, w, h, t, pointer) {
    if (!circuitCache || circuitCache.w !== w || circuitCache.h !== h) {
      circuitCache = buildCircuit(w, h);
    }
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#070814");
    g.addColorStop(1, "#0b0d1f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1.1;
    for (const tr of circuitCache.traces) {
      ctx.strokeStyle = tr.accent ? "rgba(139, 92, 246, 0.2)" : "rgba(56, 189, 248, 0.14)";
      ctx.beginPath();
      tr.pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      const start = tr.pts[0];
      const end = tr.pts[tr.pts.length - 1];
      ctx.fillStyle = tr.accent ? "rgba(167, 139, 250, 0.35)" : "rgba(56, 189, 248, 0.3)";
      ctx.beginPath(); ctx.arc(start[0], start[1], 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(end[0], end[1], 2.2, 0, Math.PI * 2); ctx.fill();

      const u = (t * tr.speed + tr.phase) % 1;
      const [px, py] = tracePointAt(tr.pts, u);
      ctx.fillStyle = tr.accent ? "rgba(196, 181, 253, 0.85)" : "rgba(125, 211, 252, 0.85)";
      ctx.beginPath(); ctx.arc(px, py, 2.3, 0, Math.PI * 2); ctx.fill();
    }

    if (pointer.active) {
      const glow = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, 130);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.14)");
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(pointer.x - 130, pointer.y - 130, 260, 260);
    }
  }

  function drawOscilloscope(ctx, w, h, t, pointer) {
    ctx.fillStyle = "#04070b";
    ctx.fillRect(0, 0, w, h);

    const cols = 10;
    const rows = 8;
    ctx.strokeStyle = "rgba(80, 220, 140, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < cols; i++) {
      const x = Math.round((w * i) / cols) + 0.5;
      ctx.moveTo(x, 0); ctx.lineTo(x, h);
    }
    for (let j = 1; j < rows; j++) {
      const y = Math.round((h * j) / rows) + 0.5;
      ctx.moveTo(0, y); ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Central subdivision ticks
    ctx.strokeStyle = "rgba(80, 220, 140, 0.22)";
    ctx.beginPath();
    for (let x = 0; x <= w; x += w / 50) {
      ctx.moveTo(x, h * 0.5 - 3); ctx.lineTo(x, h * 0.5 + 3);
    }
    for (let y = 0; y <= h; y += h / 40) {
      ctx.moveTo(w * 0.5 - 3, y); ctx.lineTo(w * 0.5 + 3, y);
    }
    ctx.stroke();

    // Subtle live harmonic wave trace near bottom
    const baseY = h * 0.84;
    const mod = pointer.active ? (pointer.y / h - 0.5) * 2.4 : 0;
    ctx.strokeStyle = "rgba(74, 222, 128, 0.28)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const nx = x / w;
      const y = baseY + Math.sin(nx * 14 + t * 2.8) * (10 + mod * 6) * Math.sin(nx * Math.PI)
        + Math.cos(nx * 29 - t * 1.9) * 4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Fine CRT scanlines
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1);
    }
  }

  function drawVectorField(ctx, w, h, t, pointer) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    g.addColorStop(0, "#0b1220");
    g.addColorStop(1, "#05070e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const step = Math.max(28, Math.round(Math.min(w, h) / 14));
    const len = step * 0.34;
    ctx.lineWidth = 1;

    for (let y = step * 0.5; y < h; y += step) {
      for (let x = step * 0.5; x < w; x += step) {
        let ang = Math.sin(x * 0.012 + t * 0.6) * Math.cos(y * 0.012 - t * 0.45) * Math.PI;
        let alpha = 0.14;
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 160 && d > 1) {
            const blend = 1 - d / 160;
            const pAng = Math.atan2(dy, dx);
            ang = ang * (1 - blend) + pAng * blend;
            alpha = 0.14 + blend * 0.36;
          }
        }
        ctx.strokeStyle = `rgba(148, 197, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5);
        ctx.lineTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5);
        ctx.stroke();
      }
    }
  }

  function renderBackdrop(ctx, id, w, h, t, pointer, shape) {
    switch (id) {
      case "radar":
        drawRadar(ctx, w, h, t, pointer);
        break;
      case "circuit":
        drawCircuit(ctx, w, h, t, pointer);
        break;
      case "oscilloscope":
        drawOscilloscope(ctx, w, h, t, pointer);
        break;
      case "vector":
        drawVectorField(ctx, w, h, t, pointer);
        break;
      case "blueprint":
      default:
        drawBlueprint(ctx, w, h, t, pointer, shape);
        break;
    }
  }

  global.ParticleBackdrops = { BACKDROPS, renderBackdrop };
})(window);
