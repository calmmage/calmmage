// XPBD / Verlet cloth physics engine with NotchBanner placements, hem cutouts,
// Velvet vs Tension Net models, multi-front aerodynamic wind, cursor brush, and LRA tethers.

export const STEP_SECONDS = 1 / 60;
export const PROJ_ZX = 0.17;
export const PROJ_ZY = -0.15;
export const CUTOUT_TAIL = 0.22;

export function cutoutOffset(u, cutoutId, tail = CUTOUT_TAIL) {
  if (cutoutId === 1) return tail * (1 - Math.abs(2 * u - 1));
  if (cutoutId === 2) return tail * Math.abs(2 * u - 1);
  if (cutoutId === 3) return tail * Math.cos((u - 0.5) * Math.PI);
  if (cutoutId === 4) return tail * 0.5 * (1 - Math.cos(6 * Math.PI * u));
  return 0;
}

export class ClothSim {
  constructor() {
    this.nodes = [];
    this.triangles = [];
    this.joints = [];
    this.cutTipNodes = [];
    this.pendingCutEdges = new Set();
    this.pins = []; // Screen-pin descriptors for subtle brass pins on Center mode
    this.topologyVersion = 1;
    this.cutCount = 0;
    this.cutEdgesCount = 0;
    this.t = 0;
    this.gustEnergy = 0;
    this.gustPhase = 0;
    this.brush = { active: false, x: 0, y: 0, vx: 0, vy: 0 };
    this.held = null; // { idx, x, y, z, neighbors: [{idx, w, ox, oy}] }

    // Default geometry params
    this.length = 1.14;
    this.panelWidth = 0.92;
    this.cols = 46;
    this.rows = 52;
    this.placement = 'center';
    this.cutoutId = 0;
    this.model = 'velvet'; // 'velvet' | 'tension'
    this.pleats = 0.85;
    this.mass = 0.22;
    this.drag = 0.986;
    this.windLevel = 1; // -2, 0, 1, 2
    this.windScale = 1.0;
    this.weatherWindMult = 1.0;
    this.brushEnabled = true;

    // Viewport transform (synced with WebGL vertex shader!)
    this.width = 1200;
    this.height = 800;
    this.scale = 500;
    this.cx = 600;
    this.top = 72;

    // Reusable buffers
    this.windForce = new Float32Array(0);
    this.posBuf = new Float32Array(0);
    this.normBuf = new Float32Array(0);
    this.uvBuf = new Float32Array(0);
    this.idxBuf = new Uint32Array(0);
  }

  projected(idx) {
    const n = this.nodes[idx];
    return [
      this.cx + this.scale * (n.x + PROJ_ZX * n.z),
      this.top + this.scale * (n.y + PROJ_ZY * n.z),
    ];
  }

  worldFromScreen(sx, sy, z) {
    return [
      (sx - this.cx) / this.scale - PROJ_ZX * z,
      (sy - this.top) / this.scale - PROJ_ZY * z,
    ];
  }

  updateViewport(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const mobile = width < 680;
    const isEdge = this.placement === 'left' || this.placement === 'right' || this.placement === 'sides';
    this.top = isEdge ? (mobile ? 18 : 22) : (mobile ? Math.min(96, height * 0.15) : height * 0.095);
    const bottomPad = mobile ? 114 : 104;
    const usableH = Math.max(220, height - this.top - bottomPad);
    let sc = Math.min((width - 40) / 1.05, usableH / (this.length * 1.18));
    if (isEdge) {
      sc = Math.min((width - 24) / 1.55, (height - this.top - 52) / (this.length * 1.06));
    } else if (Math.abs(this.windLevel) >= 2 && this.placement === 'center') {
      sc = Math.min(sc, (width - 48) / 2.25);
    }
    this.scale = Math.max(120, sc);
    this.cx = width * 0.5;
  }

  rebuild(opts = {}) {
    if (opts.placement !== undefined) this.placement = opts.placement;
    if (opts.cutoutId !== undefined) this.cutoutId = opts.cutoutId;
    if (opts.model !== undefined) this.model = opts.model;
    if (opts.cols !== undefined) this.cols = opts.cols;
    if (opts.rows !== undefined) this.rows = opts.rows;
    if (opts.pleats !== undefined) this.pleats = opts.pleats;
    if (opts.mass !== undefined) this.mass = opts.mass;
    if (opts.drag !== undefined) this.drag = opts.drag;

    this.nodes = [];
    this.triangles = [];
    this.joints = [];
    this.cutTipNodes = [];
    this.pendingCutEdges.clear();
    this.pins = [];
    this.held = null;
    this.cutCount = 0;
    this.cutEdgesCount = 0;

    this.updateViewport(this.width, this.height);

    const panels = this._panelSpecs();
    for (const spec of panels) {
      this._buildPanel(spec);
    }
    this._syncBuffers(true);
    this.topologyVersion++;
  }

  _panelSpecs() {
    const halfSpan = Math.min(0.95, (this.width * 0.49) / Math.max(120, this.scale));
    if (this.placement === 'split') {
      const w = 0.56;
      const gap = 0.08;
      const c = Math.max(18, Math.round(this.cols * 0.56));
      return [
        { x0: -w - gap * 0.5, x1: -gap * 0.5, cols: c, rows: this.rows, pinLeft: false, pinRight: false, uMin: 0, uMax: 0.48 },
        { x0: gap * 0.5, x1: w + gap * 0.5, cols: c, rows: this.rows, pinLeft: false, pinRight: false, uMin: 0.52, uMax: 1 },
      ];
    }
    if (this.placement === 'left') {
      const w = Math.min(0.86, halfSpan * 0.96);
      const c = Math.max(20, Math.round(this.cols * 0.72));
      return [
        { x0: -halfSpan, x1: -halfSpan + w, cols: c, rows: this.rows, pinLeft: true, pinRight: false, uMin: 0, uMax: 1 },
      ];
    }
    if (this.placement === 'right') {
      const w = Math.min(0.86, halfSpan * 0.96);
      const c = Math.max(20, Math.round(this.cols * 0.72));
      return [
        { x0: halfSpan - w, x1: halfSpan, cols: c, rows: this.rows, pinLeft: false, pinRight: true, uMin: 0, uMax: 1 },
      ];
    }
    if (this.placement === 'sides') {
      const w = Math.min(0.62, halfSpan * 0.64);
      const c = Math.max(16, Math.round(this.cols * 0.54));
      return [
        { x0: -halfSpan, x1: -halfSpan + w, cols: c, rows: this.rows, pinLeft: true, pinRight: false, uMin: 0, uMax: 1 },
        { x0: halfSpan - w, x1: halfSpan, cols: c, rows: this.rows, pinLeft: false, pinRight: true, uMin: 0, uMax: 1 },
      ];
    }
    // Center mantle
    const halfW = this.panelWidth * 0.5;
    return [
      { x0: -halfW, x1: halfW, cols: this.cols, rows: this.rows, pinLeft: false, pinRight: false, uMin: 0, uMax: 1 },
    ];
  }

  _buildPanel(spec) {
    const { x0, x1, cols, rows, pinLeft, pinRight, uMin, uMax } = spec;
    const base = this.nodes.length;
    const net = this.model === 'tension';
    const pleatAmp = (net ? 0.012 : 0.036) * this.pleats;

    for (let j = 0; j < rows; j++) {
      const v = j / (rows - 1);
      for (let i = 0; i < cols; i++) {
        const uLocal = i / (cols - 1);
        const u = uMin + (uMax - uMin) * uLocal;
        const hemY = this.length - cutoutOffset(u, this.cutoutId, CUTOUT_TAIL);
        const rx = x0 + (x1 - x0) * uLocal;
        const ry = v * hemY;
        const pleatWave = Math.sin(uLocal * Math.PI * 7 + v * 1.4) * Math.sin(uLocal * Math.PI);
        const rz = pleatAmp * pleatWave + v * 0.022 * Math.cos(uLocal * 6.5);

        const isTopRod = j === 0 && (
          this.placement === 'center'
            ? (i === 0 || i === cols - 1 || i % Math.max(3, Math.round(cols / 9)) === 0)
            : (i % Math.max(2, Math.round(cols / 8)) === 0 || i === 0 || i === cols - 1)
        );
        const isEdgePin = (pinLeft && i === 0 && j % 2 === 0) || (pinRight && i === cols - 1 && j % 2 === 0);
        const fixed = isTopRod || isEdgePin;

        // Weighted bottom hem for theater velvet drape (lighter in tension net)
        const hemWeight = (!net && j >= rows - 2) ? 1.55 : 1.0;
        const looseInvMass = 1 / hemWeight;
        const idx = this.nodes.length;
        this.nodes.push({
          x: rx, y: ry, z: rz,
          px: rx, py: ry, pz: rz,
          rx, ry, rz: 0,
          u, v: ry, // uv.y in physical cloth length units so shader hem matches cutouts!
          nx: 0, ny: 0, nz: 1,
          fixed,
          invMass: fixed ? 0 : looseInvMass,
          looseInvMass,
          tether: fixed ? idx : base + i,
          tetherDist: ry * 1.045,
        });
        if (j === 0 && (i === 0 || i === cols - 1)) {
          this.pins.push(idx);
        }
      }
    }

    const at = (i, j) => base + j * cols + i;
    const addJoint = (a, b, stiffness, tensionOnly = false, isBend = false) => {
      const na = this.nodes[a], nb = this.nodes[b];
      const len = Math.hypot(nb.rx - na.rx, nb.ry - na.ry, nb.rz - na.rz);
      if (len < 1e-6) return;
      this.joints.push({ a, b, rest: len, stiffness, tensionOnly, isBend });
    };

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const k = at(i, j);
        if (i + 1 < cols) addJoint(k, at(i + 1, j), net ? 0.94 : 1.0, false, false);
        if (j + 1 < rows) addJoint(k, at(i, j + 1), net ? 0.94 : 1.0, false, false);
        if (i + 1 < cols && j + 1 < rows) {
          // Alternating diagonal triangulation eliminates directional folding bias!
          const a = k, b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
          if ((i + j) % 2 === 0) {
            this.triangles.push([a, b, d], [a, d, c]);
            addJoint(a, d, net ? 0.76 : 0.86, net, false);
            addJoint(b, c, net ? 0.56 : 0.42, true, true);
          } else {
            this.triangles.push([a, b, c], [b, d, c]);
            addJoint(b, c, net ? 0.76 : 0.86, net, false);
            addJoint(a, d, net ? 0.56 : 0.42, true, true);
          }
        }
        // Bending / stretch resistance stays
        if (i + 2 < cols) addJoint(k, at(i + 2, j), net ? 0.14 : 0.36, net, true);
        if (j + 2 < rows) addJoint(k, at(i, j + 2), net ? 0.18 : 0.44, net, true);
      }
    }
  }

  appendNode(n) {
    const idx = this.nodes.length;
    this.nodes.push(n);
    return idx;
  }

  triggerGust(dir = 0) {
    this.gustEnergy = 1.0;
    this.gustPhase = dir !== 0 ? dir : (this.windLevel < 0 ? -1 : 1);
  }

  setBrush(active, sx, sy, vx, vy) {
    this.brush.active = active;
    this.brush.x = sx;
    this.brush.y = sy;
    this.brush.vx = vx;
    this.brush.vy = vy;
  }

  pickNode(sx, sy) {
    let bestIdx = -1;
    let bestDistSq = Math.max(24, this.scale * 0.048) ** 2;
    for (let i = 0; i < this.nodes.length; i++) {
      if (this.nodes[i].fixed) continue;
      const [px, py] = this.projected(i);
      const d = (px - sx) ** 2 + (py - sy) ** 2;
      if (d < bestDistSq) {
        bestDistSq = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  beginGrab(sx, sy) {
    const idx = this.pickNode(sx, sy);
    if (idx < 0) return false;
    const center = this.nodes[idx];
    // Soft neighborhood grab (connected vertices within radius) so folds pull like lush silk
    const radius = 0.075;
    const radSq = radius * radius;
    const neighbors = [];
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (n.fixed || i === idx) continue;
      const dx = n.x - center.x, dy = n.y - center.y, dz = n.z - center.z;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq < radSq) {
        const w = 1 - Math.sqrt(dSq) / radius;
        neighbors.push({ idx: i, w: w * w * 0.65, ox: dx, oy: dy, oz: dz });
      }
    }
    this.held = { idx, x: sx, y: sy, z: Math.min(0.28, center.z + 0.09), neighbors };
    return true;
  }

  moveGrab(sx, sy) {
    if (!this.held) return;
    this.held.x = sx;
    this.held.y = sy;
  }

  endGrab() {
    this.held = null;
  }

  _syncBuffers(force = false) {
    const nCount = this.nodes.length;
    const tCount = this.triangles.length;
    if (force || this.windForce.length < nCount * 3) {
      const cap = Math.max(nCount + 256, Math.ceil(nCount * 1.35));
      this.windForce = new Float32Array(cap * 3);
      this.posBuf = new Float32Array(cap * 3);
      this.normBuf = new Float32Array(cap * 3);
      this.uvBuf = new Float32Array(cap * 2);
    }
    if (force || this.idxBuf.length < tCount * 3) {
      const cap = Math.max(tCount + 512, Math.ceil(tCount * 1.35));
      this.idxBuf = new Uint32Array(cap * 3);
    }
  }

  _loadWind() {
    const nCount = this.nodes.length;
    this._syncBuffers();
    const wf = this.windForce;
    wf.fill(0, 0, nCount * 3);

    const net = this.model === 'tension';
    const baseDir = this.windLevel === 0 ? (this.gustEnergy > 0.02 ? this.gustPhase : 1) : Math.sign(this.windLevel);
    const baseMag = Math.abs(this.windLevel) === 2 ? 2.45 : (Math.abs(this.windLevel) === 1 ? 0.78 : 0.08);
    const gustAdd = this.gustEnergy * 2.85;
    const speed = baseDir * (baseMag * this.windScale * this.weatherWindMult + gustAdd) * (net ? 0.76 : 1.0);

    const nodes = this.nodes;
    const tris = this.triangles;
    for (let ti = 0; ti < tris.length; ti++) {
      const [ia, ib, ic] = tris[ti];
      const a = nodes[ia], b = nodes[ib], c = nodes[ic];
      const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
      const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const twiceArea = Math.hypot(nx, ny, nz);
      if (twiceArea < 1e-8) continue;

      const crosswind = this.t * 2.35 - a.x * baseDir * 2.9 + a.y * 0.95;
      const gust = 0.84 + 0.26 * Math.sin(crosswind) + 0.13 * Math.sin(2.15 * crosswind + 1.1);
      const vxRel = speed * gust - ((a.x - a.px) + (b.x - b.px) + (c.x - c.px)) / (3 * STEP_SECONDS);
      const vyRel = -Math.abs(speed) * 0.07 * gust - ((a.y - a.py) + (b.y - b.py) + (c.y - c.py)) / (3 * STEP_SECONDS);
      const vzRel = speed * (0.40 + 0.36 * Math.sin(crosswind + 0.4)) - ((a.z - a.pz) + (b.z - b.pz) + (c.z - c.pz)) / (3 * STEP_SECONDS);

      const nSpeed = Math.max(-8.5, Math.min(8.5, (vxRel * nx + vyRel * ny + vzRel * nz) / twiceArea));
      const pressure = 0.5 * 1.18 * 0.92 * nSpeed * Math.abs(nSpeed) / 6;
      const skin = 0.5 * 1.18 * 0.018 * twiceArea * Math.min(8.5, Math.hypot(vxRel, vyRel, vzRel)) / 6;
      const fx = nx * pressure + vxRel * skin;
      const fy = ny * pressure + vyRel * skin;
      const fz = nz * pressure + vzRel * skin;

      wf[ia * 3] += fx; wf[ia * 3 + 1] += fy; wf[ia * 3 + 2] += fz;
      wf[ib * 3] += fx; wf[ib * 3 + 1] += fy; wf[ib * 3 + 2] += fz;
      wf[ic * 3] += fx; wf[ic * 3 + 1] += fy; wf[ic * 3 + 2] += fz;
    }
  }

  step() {
    this.t += STEP_SECONDS;
    if (this.gustEnergy > 0.001) this.gustEnergy *= 0.965;
    else this.gustEnergy = 0;

    this._loadWind();
    const nodes = this.nodes;
    const wf = this.windForce;
    const cellArea = (this.panelWidth / Math.max(12, this.cols - 1)) * (this.length / Math.max(12, this.rows - 1));
    const response = (STEP_SECONDS * STEP_SECONDS) / Math.max(1e-5, this.mass * cellArea * 1.45);
    const gravity = this.model === 'tension' ? 0.00050 : 0.00068;
    const drag = this.drag;

    const brushOn = this.brushEnabled && this.brush.active && !this.held;
    const brushRad = Math.max(38, this.scale * 0.11);
    const brushRadSq = brushRad * brushRad;
    const bvx = Math.max(-22, Math.min(22, this.brush.vx)) / this.scale;
    const bvy = Math.max(-22, Math.min(22, this.brush.vy)) / this.scale;

    for (let k = 0; k < nodes.length; k++) {
      const p = nodes[k];
      if (p.fixed || p.invMass <= 0) continue;
      const x = p.x, y = p.y, z = p.z;
      const scaleF = response * p.invMass;
      let dx = (x - p.px) * drag + wf[k * 3] * scaleF;
      let dy = (y - p.py) * drag + gravity + wf[k * 3 + 1] * scaleF;
      let dz = (z - p.pz) * drag + wf[k * 3 + 2] * scaleF;

      if (brushOn) {
        const sx = this.cx + this.scale * (x + PROJ_ZX * z);
        const sy = this.top + this.scale * (y + PROJ_ZY * z);
        const ex = sx - this.brush.x, ey = sy - this.brush.y;
        const dSq = ex * ex + ey * ey;
        if (dSq < brushRadSq) {
          const w = 1 - Math.sqrt(dSq) / brushRad;
          const push = w * w * 0.24;
          dx += bvx * push;
          dy += bvy * push;
          dz += Math.hypot(bvx, bvy) * push * 0.55;
        }
      }

      // Clamp extreme impulses to guarantee unconditional stability after wild cuts/drags
      const maxDisp = 0.085;
      const disp = Math.hypot(dx, dy, dz);
      if (disp > maxDisp) {
        const s = maxDisp / disp;
        dx *= s; dy *= s; dz *= s;
      }

      p.x = x + dx;
      p.y = y + dy;
      p.z = Math.max(-0.65, Math.min(0.65, z + dz));
      p.px = x; p.py = y; p.pz = z;

      // Soft floor far below stage so detached fragments fall gracefully out of view
      if (p.y > 3.6) {
        p.y = 3.6;
        p.py = 3.6;
      }
    }

    const joints = this.joints;
    const jLen = joints.length;
    const iters = this.model === 'tension' ? 7 : 6;
    for (let it = 0; it < iters; it++) {
      const rev = (it & 1) === 1;
      for (let idx = 0; idx < jLen; idx++) {
        const j = joints[rev ? jLen - 1 - idx : idx];
        if (j.isBend && (it & 1) === 1) continue;
        const a = nodes[j.a], b = nodes[j.b];
        const wa = a.invMass, wb = b.invMass;
        const wSum = wa + wb;
        if (wSum <= 0) continue;
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const len = Math.hypot(dx, dy, dz);
        if (len < 1e-7) continue;
        if (j.tensionOnly && len <= j.rest) continue;
        const corr = j.stiffness * (len - j.rest) / (len * wSum);
        const cx = dx * corr, cy = dy * corr, cz = dz * corr;
        if (wa > 0) { a.x += cx * wa; a.y += cy * wa; a.z += cz * wa; }
        if (wb > 0) { b.x -= cx * wb; b.y -= cy * wb; b.z -= cz * wb; }
      }

      // Long-Range Attachment (LRA) tethers prevent vertical sag while remaining 0 for detached pieces
      if (it === iters - 1) {
        for (let k = 0; k < nodes.length; k++) {
          const p = nodes[k];
          if (p.fixed || p.tether < 0 || p.tether >= nodes.length) continue;
          const anchor = nodes[p.tether];
          const dx = p.x - anchor.x, dy = p.y - anchor.y, dz = p.z - anchor.z;
          const len = Math.hypot(dx, dy, dz);
          if (len > p.tetherDist && len > 1e-6) {
            const pull = (len - p.tetherDist) / len * 0.55;
            p.x -= dx * pull;
            p.y -= dy * pull;
            p.z -= dz * pull;
          }
        }
      }

      if (this.held) {
        const h = this.held;
        const [wx, wy] = this.worldFromScreen(h.x, h.y, h.z);
        const hp = nodes[h.idx];
        hp.x = wx; hp.y = wy; hp.z = h.z;
        for (const nb of h.neighbors) {
          const np = nodes[nb.idx];
          if (!np || np.fixed) continue;
          np.x += (wx + nb.ox - np.x) * nb.w;
          np.y += (wy + nb.oy - np.y) * nb.w;
          np.z += (h.z + nb.oz - np.z) * nb.w;
        }
      }
    }

    // Decay brush velocity smoothly when cursor stops
    this.brush.vx *= 0.65;
    this.brush.vy *= 0.65;
  }

  packGeometry() {
    this._syncBuffers();
    const nodes = this.nodes;
    const tris = this.triangles;
    const pos = this.posBuf;
    const norm = this.normBuf;
    const uv = this.uvBuf;
    const idx = this.idxBuf;

    const nCount = nodes.length;
    norm.fill(0, 0, nCount * 3);
    for (let k = 0; k < nCount; k++) {
      const p = nodes[k];
      pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z;
      uv[k * 2] = p.u; uv[k * 2 + 1] = p.v;
    }

    let c = 0;
    for (let ti = 0; ti < tris.length; ti++) {
      const [ia, ib, ic] = tris[ti];
      const a = nodes[ia], b = nodes[ib], d = nodes[ic];
      const ax = b.x - a.x, ay = b.y - a.y, az = b.z - a.z;
      const bx = d.x - a.x, by = d.y - a.y, bz = d.z - a.z;
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      norm[ia * 3] += nx; norm[ia * 3 + 1] += ny; norm[ia * 3 + 2] += nz;
      norm[ib * 3] += nx; norm[ib * 3 + 1] += ny; norm[ib * 3 + 2] += nz;
      norm[ic * 3] += nx; norm[ic * 3 + 1] += ny; norm[ic * 3 + 2] += nz;
      idx[c++] = ia; idx[c++] = ib; idx[c++] = ic;
    }

    return {
      positions: pos.subarray(0, nCount * 3),
      normals: norm.subarray(0, nCount * 3),
      uvs: uv.subarray(0, nCount * 2),
      indices: idx.subarray(0, c),
      indexCount: c,
      nodeCount: nCount,
      triCount: tris.length,
    };
  }
}
