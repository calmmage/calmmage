// Bundled Lemniscate & Heart particle fields with 3D cube projection, trails, scatter, and techy backdrops.
(function () {
  const { BACKDROPS, renderBackdrop } = window.ParticleBackdrops;
  const params = new URLSearchParams(window.location.search);

  const VALID_SHAPES = ["lemniscate", "heart"];
  const VALID_BGS = BACKDROPS.map((b) => b.id);

  let currentShape = VALID_SHAPES.includes(params.get("shape")) ? params.get("shape") : "lemniscate";
  let currentBg = VALID_BGS.includes(params.get("bg")) ? params.get("bg") : (currentShape === "heart" ? "circuit" : "blueprint");
  const showHud = params.get("hud") !== "0";

  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");

  const HEART_COLORS = [
    "#ff3b5c",
    "#ff5c8a",
    "#ff758f",
    "#ff2a6d",
    "#ff9ebb",
    "#fb7185",
    "#f43f5e",
    "#e879f9",
  ];
  const LEMNISCATE_COLORS = ["#f8fafc", "#e0f2fe", "#bae6fd", "#7dd3fc"];

  const NUM_PARTICLES = 100;
  const NUM_TRAILS = 18;
  const REACTION_DISTANCE = 1.35;
  const REACTION_STRENGTH = 0.032;
  const FOLLOW_SPEED = 0.022;
  const TRAIL_FOLLOW_SPEED = 0.14;

  let width = 1;
  let height = 1;
  let dpr = 1;
  let particles = [];
  let shockwaves = [];
  let scatterUntil = 0;
  let simTime = 0;
  let elapsed = 0;

  const pointer = { x: 0, y: 0, wx: 0, wy: 0, active: false };

  function worldScale() {
    return Math.min(width, height) * (currentShape === "heart" ? 0.19 : 0.105);
  }

  function screenToWorld(sx, sy) {
    const s = worldScale();
    return {
      x: (sx - width * 0.5) / s,
      y: (height * 0.5 - sy) / s,
    };
  }

  function worldToScreen(wx, wy) {
    const s = worldScale();
    return {
      x: width * 0.5 + wx * s,
      y: height * 0.5 - wy * s,
    };
  }

  function targetFor(offset, t) {
    if (currentShape === "heart") {
      const theta = t * 0.22 + offset;
      const r = 1.9;
      return {
        x: r * Math.pow(Math.sin(theta), 3),
        y: r * (0.8125 * Math.cos(theta) - 0.3125 * Math.cos(2 * theta) - 0.125 * Math.cos(3 * theta) - 0.0625 * Math.cos(4 * theta)),
      };
    }
    // Lemniscate of Bernoulli
    const theta = t * 0.52 + offset;
    const r = 3.55;
    return {
      x: r * Math.cos(theta),
      y: (r * Math.sin(2 * theta)) / 2,
    };
  }

  function buildParticles(preservePositions) {
    const palette = currentShape === "heart" ? HEART_COLORS : LEMNISCATE_COLORS;
    const next = [];
    for (let i = 0; i < NUM_PARTICLES; i++) {
      const offset = (i / NUM_PARTICLES) * Math.PI * 2;
      const target = targetFor(offset, simTime);
      const prev = preservePositions && particles[i] ? particles[i] : null;
      const x = prev ? prev.x : target.x * 0.92;
      const y = prev ? prev.y : target.y * 0.92;
      const trail = prev
        ? prev.trail.map((pt) => ({ x: pt.x, y: pt.y }))
        : Array.from({ length: NUM_TRAILS }, () => ({ x, y }));
      next.push({
        x,
        y,
        offset,
        spin: (i % 7) * 0.4,
        color: palette[i % palette.length],
        trail,
      });
    }
    particles = next;
  }

  function scatter(wx, wy, strength, radius) {
    for (const p of particles) {
      const dx = p.x - wx;
      const dy = p.y - wy;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < radius) {
        const push = (strength * (1 - dist / radius)) / Math.max(dist, 0.25);
        p.x += dx * push;
        p.y += dy * push;
      }
    }
  }

  function triggerBurst(sx, sy) {
    const wpt = screenToWorld(sx, sy);
    scatter(wpt.x, wpt.y, 1.85, 5.5);
    scatterUntil = performance.now() + 420;
    shockwaves.push({ x: sx, y: sy, r: 8, alpha: 0.7 });
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawCube(x, y, size, angle, fill, wireframe) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const half = size * 0.5;
    const depth = size * 0.34;
    // Slight 3D extruded face
    ctx.fillStyle = fill;
    ctx.fillRect(-half, -half, size, size);
    if (wireframe) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 0.85;
      ctx.strokeRect(-half, -half, size, size);
      ctx.beginPath();
      ctx.moveTo(-half, -half); ctx.lineTo(-half + depth, -half - depth);
      ctx.lineTo(half + depth, -half - depth); ctx.lineTo(half, -half);
      ctx.stroke();
    }
    ctx.restore();
  }

  function step(dt) {
    simTime += dt;
    elapsed += dt;
    const followFactor = performance.now() < scatterUntil ? FOLLOW_SPEED * 0.45 : FOLLOW_SPEED;

    for (const p of particles) {
      const target = targetFor(p.offset, simTime);
      const dx = target.x - p.x;
      const dy = target.y - p.y;
      const dist = Math.hypot(dx, dy);
      const gain = Math.min(0.32, followFactor * (1.8 + dist * 1.1));
      p.x += dx * gain;
      p.y += dy * gain;

      let leadX = p.x;
      let leadY = p.y;
      for (let j = 0; j < p.trail.length; j++) {
        const tr = p.trail[j];
        tr.x += (leadX - tr.x) * (TRAIL_FOLLOW_SPEED + j * 0.008);
        tr.y += (leadY - tr.y) * (TRAIL_FOLLOW_SPEED + j * 0.008);
        leadX = tr.x;
        leadY = tr.y;
      }
    }

    if (pointer.active) {
      scatter(pointer.wx, pointer.wy, REACTION_STRENGTH, REACTION_DISTANCE);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += dt * 360;
      sw.alpha -= dt * 1.15;
      if (sw.alpha <= 0) shockwaves.splice(i, 1);
    }
  }

  function render() {
    renderBackdrop(ctx, currentBg, width, height, elapsed, pointer, currentShape);

    const cubeSize = Math.max(4.5, Math.min(width, height) * 0.0135);
    const isHeart = currentShape === "heart";

    // Draw trails first
    for (const p of particles) {
      for (let j = p.trail.length - 1; j >= 0; j--) {
        const pt = worldToScreen(p.trail[j].x, p.trail[j].y);
        const fade = 1 - j / p.trail.length;
        const sz = cubeSize * (0.45 + fade * 0.48);
        ctx.globalAlpha = fade * (isHeart ? 0.55 : 0.62);
        ctx.fillStyle = p.color;
        ctx.fillRect(pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
      }
    }

    // Draw leading cubes
    ctx.globalAlpha = 1;
    for (const p of particles) {
      const pt = worldToScreen(p.x, p.y);
      drawCube(pt.x, pt.y, cubeSize, elapsed * 1.4 + p.spin, p.color, isHeart);
    }

    // Shockwave rings
    for (const sw of shockwaves) {
      ctx.strokeStyle = isHeart
        ? `rgba(255, 117, 143, ${sw.alpha.toFixed(3)})`
        : `rgba(125, 211, 252, ${sw.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // UI wiring
  const hud = document.getElementById("hud");
  if (!showHud && hud) hud.hidden = true;

  function syncHud() {
    if (!hud) return;
    hud.querySelectorAll("[data-shape]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.shape === currentShape));
    });
    hud.querySelectorAll("[data-bg]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.bg === currentBg));
    });
  }

  function setShape(shape) {
    if (!VALID_SHAPES.includes(shape) || shape === currentShape) return;
    currentShape = shape;
    buildParticles(true);
    syncHud();
  }

  function setBg(bg) {
    if (!VALID_BGS.includes(bg)) return;
    currentBg = bg;
    syncHud();
  }

  if (hud) {
    const bgGroup = document.getElementById("bg-group");
    BACKDROPS.forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.bg = b.id;
      btn.textContent = b.label;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        setBg(b.id);
      });
      bgGroup.appendChild(btn);
    });
    hud.querySelectorAll("[data-shape]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        setShape(btn.dataset.shape);
      });
    });
    syncHud();
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== window.parent) return;
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "particles:set") {
      if (msg.shape) setShape(msg.shape);
      if (msg.bg) setBg(msg.bg);
    }
  });

  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const wpt = screenToWorld(e.clientX, e.clientY);
    pointer.wx = wpt.x;
    pointer.wy = wpt.y;
    pointer.active = true;
  });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    triggerBurst(e.clientX, e.clientY);
    if (window.parent !== window) window.parent.postMessage(
      {type: "art:interaction", result: "Pulse: " + currentShape + " on " + currentBg}, location.origin);

  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "1") setShape("lemniscate");
    if (e.key === "2") setShape("heart");
    if (e.key.toLowerCase() === "b") {
      const idx = (VALID_BGS.indexOf(currentBg) + 1) % VALID_BGS.length;
      setBg(VALID_BGS[idx]);
    }
  });

  window.addEventListener("resize", resize);
  resize();
  buildParticles(false);

  render();
  canvas.dataset.ready = "1";
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    step(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
