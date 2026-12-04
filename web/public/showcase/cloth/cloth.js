// The Mantle · Banner Studio WebGL2 Application
// Integrates XPBD cloth physics, exact manifold edge-split cutting, WebGL2 procedural shaders,
// shape-adaptive live billiard caustics, weather overlay, and Banner Studio controls.

import {
  DYES, PLACEMENTS, CUTOUTS, WEATHERS, STRAND_SPACINGS, RESOLUTIONS, STYLES,
  STYLE_BY_ID, DYE_BY_ID, CUTOUT_BY_ID, WEATHER_BY_ID, STRAND_BY_ID, RESOLUTION_BY_ID,
  hexToRgb,
} from './presets.js';
import { ClothSim, CUTOUT_TAIL } from './sim.js';
import { beginCutStroke, cutStroke, endCutStroke } from './cut.js';
import { VERTEX_SHADER, FRAGMENT_SHADER, makeClassicStamp } from './shaders.js';
import { BilliardEngine } from './billiard.js';
import { OverlayFX } from './weather.js';

const canvas = document.querySelector('#cloth');
const fxCanvas = document.querySelector('#fx');
const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });

if (!gl) {
  const err = document.querySelector('.error');
  err.hidden = false;
  err.textContent = 'WebGL2 hardware acceleration is required to run this fabric studio.';
  throw new Error('WebGL2 unavailable');
}

// --- Compile WebGL2 Program ---
function compileShader(type, source) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile error');
  }
  return sh;
}

const program = gl.createProgram();
gl.attachShader(program, compileShader(gl.VERTEX_SHADER, VERTEX_SHADER));
gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  throw new Error(gl.getProgramInfoLog(program) || 'Program link error');
}
gl.useProgram(program);

const U = {};
for (const name of [
  'uViewport', 'uOrigin', 'uSize', 'uStyle', 'uDye', 'uCutout', 'uTint',
  'uLength', 'uTail', 'uOpacity', 'uRepeats', 'uScale', 'uDetail', 'uTime',
  'uAlive', 'uSpeed', 'uThreadDetail', 'uStampTex', 'uLiveTex',
]) {
  U[name] = gl.getUniformLocation(program, name);
}
const uHeadsLoc = gl.getUniformLocation(program, 'uHeads');

const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

function makeAttrib(name, size) {
  const buf = gl.createBuffer();
  const loc = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  return buf;
}

const posBuffer = makeAttrib('aPos', 3);
const normBuffer = makeAttrib('aNorm', 3);
const uvBuffer = makeAttrib('aUv', 2);
const idxBuffer = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);

// Textures: Unit 0 = Classic stamp (silk/linen), Unit 1 = Live billiard caustics
const stampTex = gl.createTexture();
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, stampTex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.uniform1i(U.uStampTex, 0);

const liveTex = gl.createTexture();
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, liveTex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.uniform1i(U.uLiveTex, 1);

let stampVariantLoaded = '';
function ensureClassicStamp(variant) {
  if (stampVariantLoaded === variant) return;
  stampVariantLoaded = variant;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, stampTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeClassicStamp(variant));
  gl.generateMipmap(gl.TEXTURE_2D);
}

// --- Application State ---
const state = {
  mode: 'grab', // 'grab' | 'cut'
  styleId: 'velvet-robe',
  dyeId: 'garnet',
  customHex: '#8b46b8',
  placement: 'center',
  cutout: 'none',
  weather: 'clear',
  strand: 'fine',
  resolution: 'standard',
  model: 'velvet',
  alive: true,
  fadeTrail: true,
  scale: 1.0,
  detail: 0.35,
  speed: 1.0,
  windLevel: 1,
  windScale: 1.0,
  pleats: 0.85,
  hoverFade: 0,
  brushEnabled: true,
  themeOverride: null, // null = follow style, 'dark' | 'light'
  pointerOverCloth: false,
  currentOpacity: 1.0,
};

const sim = new ClothSim();
const billiard = new BilliardEngine();
const fx = new OverlayFX(fxCanvas);

// --- DOM References ---
const grabBtn = document.querySelector('#grab');
const cutBtn = document.querySelector('#cut');
const fabricSel = document.querySelector('#fabric');
const airSel = document.querySelector('#air');
const resetBtn = document.querySelector('#reset');
const studioBtn = document.querySelector('#studioBtn');
const studioEl = document.querySelector('#studio');
const studioClose = document.querySelector('#studioClose');
const studioSubtitle = document.querySelector('#studioSubtitle');
const hintEl = document.querySelector('#hint');
const statusEl = document.querySelector('#status');
const castEl = document.querySelector('#cast');
const meshStatsEl = document.querySelector('#meshStats');
const fpsStatsEl = document.querySelector('#fpsStats');

// --- Sync Helpers ---
function activeStyle() { return STYLE_BY_ID[state.styleId] || STYLES[0]; }
function activeCutout() { return CUTOUT_BY_ID[state.cutout] || CUTOUTS[0]; }
function activeWeather() { return WEATHER_BY_ID[state.weather] || WEATHERS[0]; }
function activeStrand() { return STRAND_BY_ID[state.strand] || STRAND_SPACINGS[2]; }
function activeResolution() { return RESOLUTION_BY_ID[state.resolution] || RESOLUTIONS[0]; }

function applyTheme() {
  const theme = state.themeOverride || activeStyle().backdrop || 'dark';
  document.body.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#12141a' : '#e7e0d1';
  const btn = document.querySelector('#themeToggle');
  if (btn) btn.textContent = `Backdrop: ${theme === 'dark' ? 'Dark' : 'Light'}`;
}

function updateCanvasDatasets() {
  canvas.dataset.cutEdges = String(sim.cutEdgesCount);
  canvas.dataset.cuts = String(sim.cutCount);
  canvas.dataset.nodes = String(sim.nodes.length);
  canvas.dataset.held = String(Boolean(sim.held));
  canvas.dataset.style = state.styleId;
  canvas.dataset.placement = state.placement;
}

function rebuildMesh() {
  const st = activeStyle();
  const res = activeResolution();
  sim.windLevel = state.windLevel;
  sim.windScale = state.windScale;
  sim.weatherWindMult = activeWeather().windMult;
  sim.brushEnabled = state.brushEnabled;
  sim.rebuild({
    placement: state.placement,
    cutoutId: activeCutout().shaderId,
    model: state.model,
    cols: res.cols,
    rows: res.rows,
    pleats: state.pleats,
    mass: st.mass,
    drag: st.drag,
  });
  castEl.style.opacity = state.placement === 'center' ? '1' : '0.25';
  billiard.reset(activeCutout().shaderId);
  updateCanvasDatasets();
}

function applyStyle(id, keepDye = false) {
  const st = STYLE_BY_ID[id];
  if (!st) return;
  state.styleId = st.id;
  if (!keepDye && st.defaultDye) state.dyeId = st.defaultDye;
  const prevModel = state.model;
  state.model = st.model || 'velvet';
  sim.mass = st.mass;
  sim.drag = st.drag;
  if (st.id === 'silk-mantle') ensureClassicStamp('silk');
  else if (st.id === 'linen-mantle') ensureClassicStamp('linen');
  if (prevModel !== state.model) rebuildMesh();
  applyTheme();
  syncUI();
  updateCanvasDatasets();
}

function setMode(next) {
  state.mode = next;
  sim.endGrab();
  endCutStroke(sim);
  canvas.classList.toggle('cut', next === 'cut');
  grabBtn.setAttribute('aria-pressed', String(next === 'grab'));
  cutBtn.setAttribute('aria-pressed', String(next === 'cut'));
  hintEl.textContent = next === 'grab'
    ? 'Drag to pull folds, right-drag to slice cleanly · Press S for Banner Studio.'
    : 'Draw along any curve or diagonal to slice with razor-clean edges · R to mend.';
}

function toggleStudio(force) {
  const open = force !== undefined ? force : studioEl.hidden;
  studioEl.hidden = !open;
  studioBtn.setAttribute('aria-pressed', String(open));
}

// --- Build Banner Studio Controls ---
function buildControls() {
  // Bottom quick select grouped by category
  const groups = new Map();
  for (const st of STYLES) {
    if (!groups.has(st.group)) groups.set(st.group, []);
    groups.get(st.group).push(st);
  }
  fabricSel.innerHTML = '';
  for (const [groupName, items] of groups.entries()) {
    const og = document.createElement('optgroup');
    og.label = groupName;
    for (const item of items) {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = item.label;
      og.append(opt);
    }
    fabricSel.append(og);
  }

  // Dye swatches + custom picker
  const dyeWrap = document.querySelector('#dyeSwatches');
  for (const d of DYES) {
    const btn = document.createElement('button');
    btn.className = 'swatch';
    btn.style.background = d.hex;
    btn.title = d.label;
    btn.dataset.dye = d.id;
    btn.setAttribute('aria-label', d.label);
    btn.onclick = () => { state.dyeId = d.id; syncUI(); };
    dyeWrap.append(btn);
  }
  const customWrap = document.createElement('label');
  customWrap.className = 'custom-swatch';
  customWrap.innerHTML = `<input type="color" id="customColor" value="${state.customHex}"><span>Custom</span>`;
  customWrap.querySelector('input').oninput = (e) => {
    state.customHex = e.target.value;
    state.dyeId = 'custom';
    syncUI();
  };
  dyeWrap.append(customWrap);

  // Placement chips
  const plWrap = document.querySelector('#placementChips');
  for (const pl of PLACEMENTS) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.placement = pl.id;
    b.textContent = pl.label;
    b.title = pl.tip;
    b.onclick = () => { state.placement = pl.id; rebuildMesh(); syncUI(); };
    plWrap.append(b);
  }

  // Cutout chips
  const cutWrap = document.querySelector('#cutoutChips');
  for (const c of CUTOUTS) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.cutout = c.id;
    b.textContent = c.label;
    b.onclick = () => { state.cutout = c.id; rebuildMesh(); syncUI(); };
    cutWrap.append(b);
  }

  // Grouped style chips in Studio
  const sgWrap = document.querySelector('#styleGroups');
  for (const [groupName, items] of groups.entries()) {
    const title = document.createElement('div');
    title.className = 'style-group-title';
    title.textContent = groupName;
    sgWrap.append(title);
    const row = document.createElement('div');
    row.className = 'chips';
    for (const item of items) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.dataset.style = item.id;
      b.textContent = item.label;
      b.title = item.note;
      b.onclick = () => applyStyle(item.id, false);
      row.append(b);
    }
    sgWrap.append(row);
  }

  // Strand spacing chips
  const strandWrap = document.querySelector('#strandChips');
  for (const sp of STRAND_SPACINGS) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.strand = sp.id;
    b.textContent = sp.label;
    b.onclick = () => { state.strand = sp.id; syncUI(); };
    strandWrap.append(b);
  }

  // Weather chips
  const wWrap = document.querySelector('#weatherChips');
  for (const w of WEATHERS) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.weather = w.id;
    b.textContent = w.label;
    b.onclick = () => {
      state.weather = w.id;
      sim.weatherWindMult = w.windMult;
      fx.setWeather(w.id);
      syncUI();
    };
    wWrap.append(b);
  }

  // Resolution chips
  const resWrap = document.querySelector('#resChips');
  for (const r of RESOLUTIONS) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.dataset.res = r.id;
    b.textContent = r.label;
    b.onclick = () => { state.resolution = r.id; rebuildMesh(); syncUI(); };
    resWrap.append(b);
  }

  // Studio tabs
  const tabs = document.querySelectorAll('.studio-tabs button');
  tabs.forEach((btn) => {
    btn.onclick = () => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === btn)));
      for (const id of ['look', 'weather', 'physics']) {
        document.querySelector(`#tab-${id}`).hidden = btn.dataset.tab !== id;
      }
    };
  });

  // Model chips
  document.querySelectorAll('#modelChips .chip').forEach((btn) => {
    btn.onclick = () => {
      state.model = btn.dataset.model;
      rebuildMesh();
      syncUI();
    };
  });

  // Design sliders & toggles
  document.querySelector('#aliveToggle').onchange = (e) => {
    state.alive = e.target.checked;
    billiard.alive = state.alive;
  };
  document.querySelector('#fadeToggle').onchange = (e) => {
    state.fadeTrail = e.target.checked;
    billiard.fadeTrail = state.fadeTrail;
  };
  document.querySelector('#scaleSlider').oninput = (e) => {
    state.scale = Number(e.target.value);
    document.querySelector('#scaleVal').textContent = `${state.scale.toFixed(2)}×`;
  };
  document.querySelector('#detailSlider').oninput = (e) => {
    state.detail = Number(e.target.value);
    document.querySelector('#detailVal').textContent = `${Math.round(state.detail * 100)}%`;
  };
  document.querySelector('#speedSlider').oninput = (e) => {
    state.speed = Number(e.target.value);
    billiard.speed = state.speed;
    document.querySelector('#speedVal').textContent = `${state.speed.toFixed(2)}×`;
  };
  document.querySelector('#windSlider').oninput = (e) => {
    state.windScale = Number(e.target.value);
    sim.windScale = state.windScale;
    document.querySelector('#windVal').textContent = `${state.windScale.toFixed(2)}×`;
  };
  document.querySelector('#pleatsSlider').oninput = (e) => {
    state.pleats = Number(e.target.value);
    document.querySelector('#pleatsVal').textContent = `${Math.round(state.pleats * 100)}%`;
    rebuildMesh();
  };
  document.querySelector('#hoverFadeSlider').oninput = (e) => {
    state.hoverFade = Number(e.target.value);
    document.querySelector('#hoverFadeVal').textContent = state.hoverFade > 0.01 ? `${Math.round((1 - state.hoverFade) * 100)}%` : 'Off';
  };
  document.querySelector('#brushToggle').onchange = (e) => {
    state.brushEnabled = e.target.checked;
    sim.brushEnabled = state.brushEnabled;
  };
  document.querySelector('#themeToggle').onclick = () => {
    const cur = document.body.dataset.theme;
    state.themeOverride = cur === 'dark' ? 'light' : 'dark';
    applyTheme();
  };
  document.querySelector('#randomizeBtn').onclick = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const st = pick(STYLES);
    state.dyeId = pick(DYES).id;
    state.cutout = pick(CUTOUTS).id;
    state.placement = pick(PLACEMENTS).id;
    state.scale = +(0.75 + Math.random() * 0.65).toFixed(2);
    state.detail = +(Math.random()).toFixed(2);
    applyStyle(st.id, true);
    rebuildMesh();
    syncUI();
    statusEl.textContent = `Randomized: ${st.label}.`;
  };
  document.querySelector('#gustBtn').onclick = () => {
    sim.triggerGust();
    statusEl.textContent = 'Wind gust sent.';
  };
  document.querySelector('#studioMendBtn').onclick = () => resetBtn.click();
}

function syncUI() {
  const st = activeStyle();
  fabricSel.value = st.id;
  studioSubtitle.textContent = st.label;
  document.querySelector('#dyeLabel').textContent = state.dyeId === 'custom' ? state.customHex : (DYE_BY_ID[state.dyeId]?.label || 'Garnet');
  document.querySelector('#weatherLabel').textContent = activeWeather().label;

  document.querySelectorAll('#dyeSwatches .swatch').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.dye === state.dyeId));
  });
  document.querySelectorAll('#placementChips .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.placement === state.placement));
  });
  document.querySelectorAll('#cutoutChips .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.cutout === state.cutout));
  });
  document.querySelectorAll('#styleGroups .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.style === state.styleId));
  });
  document.querySelectorAll('#strandChips .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.strand === state.strand));
  });
  document.querySelectorAll('#weatherChips .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.weather === state.weather));
  });
  document.querySelectorAll('#resChips .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.res === state.resolution));
  });
  document.querySelectorAll('#modelChips .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.model === state.model));
  });

  document.querySelector('#strandSection').hidden = !st.hasStrands;
  document.querySelector('#aliveRow').hidden = !st.hasAlive;
  document.querySelector('#speedRow').hidden = !st.hasAlive;
  document.querySelector('#fadeRow').hidden = !st.hasFade;
  document.querySelector('#scaleRow').hidden = !st.hasScale;
  document.querySelector('#detailRow').hidden = !st.hasDetail;
  document.querySelector('#designSection').hidden = !(st.hasAlive || st.hasScale || st.hasDetail || st.hasFade);

  document.querySelector('#scaleSlider').value = String(state.scale);
  document.querySelector('#scaleVal').textContent = `${state.scale.toFixed(2)}×`;
  document.querySelector('#detailSlider').value = String(state.detail);
  document.querySelector('#detailVal').textContent = `${Math.round(state.detail * 100)}%`;
  document.querySelector('#speedSlider').value = String(state.speed);
  document.querySelector('#speedVal').textContent = `${state.speed.toFixed(2)}×`;
}

// --- Resize & Viewport ---
let viewWidth = 0, viewHeight = 0, dpr = 1;
function resize() {
  viewWidth = canvas.clientWidth || window.innerWidth;
  viewHeight = canvas.clientHeight || window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(viewWidth * dpr);
  canvas.height = Math.round(viewHeight * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  sim.updateViewport(viewWidth, viewHeight);
  fx.resize(viewWidth, viewHeight, dpr);
}

// --- Pointer Interaction (Grab, Right-Drag Cut, Cut Mode, Cursor Brush) ---
let activePointer = null;
let pointerAction = null; // 'grab' | 'cut'
let lastCutPt = null;
let lastHoverPt = null;

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  if (activePointer !== null) return;
  const isRight = e.button === 2;
  if (e.button !== 0 && !isRight) return;

  activePointer = e.pointerId;
  canvas.setPointerCapture(activePointer);
  const x = e.offsetX, y = e.offsetY;

  if (state.mode === 'cut' || isRight) {
    pointerAction = 'cut';
    beginCutStroke(sim);
    lastCutPt = [x, y];
    fx.addBladePoint(x, y);
    sim.cutCount++;
    return;
  }

  pointerAction = 'grab';
  if (sim.beginGrab(x, y)) {
    updateCanvasDatasets();
  }
});

canvas.addEventListener('pointermove', (e) => {
  const x = e.offsetX, y = e.offsetY;
  state.pointerOverCloth = true;

  if (e.pointerId === activePointer) {
    if (pointerAction === 'cut' && lastCutPt) {
      const dist = Math.hypot(x - lastCutPt[0], y - lastCutPt[1]);
      if (dist >= 2.0) {
        const hits = cutStroke(sim, lastCutPt[0], lastCutPt[1], x, y);
        fx.addBladePoint(x, y);
        lastCutPt = [x, y];
        if (hits > 0) updateCanvasDatasets();
      }
      return;
    }
    if (pointerAction === 'grab') {
      sim.moveGrab(x, y);
      return;
    }
  }

  // Passive cursor brushing across folds when not dragging
  if (activePointer === null) {
    if (lastHoverPt) {
      sim.setBrush(true, x, y, x - lastHoverPt[0], y - lastHoverPt[1]);
    }
    lastHoverPt = [x, y];
  }
});

canvas.addEventListener('pointerleave', () => {
  state.pointerOverCloth = false;
  lastHoverPt = null;
  sim.setBrush(false, 0, 0, 0, 0);
});

function releasePointer() {
  if (pointerAction === 'cut') {
    endCutStroke(sim);
    fx.endBlade();
    statusEl.textContent = 'Cut complete.';
  } else if (pointerAction === 'grab') {
    sim.endGrab();
  }
  activePointer = null;
  pointerAction = null;
  lastCutPt = null;
  updateCanvasDatasets();
}

canvas.addEventListener('pointerup', releasePointer);
canvas.addEventListener('lostpointercapture', releasePointer);

// --- Toolbar & Keyboard Wiring ---
grabBtn.onclick = () => setMode('grab');
cutBtn.onclick = () => setMode('cut');
fabricSel.onchange = (e) => applyStyle(e.target.value, false);
airSel.onchange = (e) => {
  state.windLevel = Number(e.target.value);
  sim.windLevel = state.windLevel;
  sim.updateViewport(viewWidth, viewHeight);
};
resetBtn.onclick = () => {
  rebuildMesh();
  statusEl.textContent = 'Fabric mended.';
};
studioBtn.onclick = () => toggleStudio();
studioClose.onclick = () => toggleStudio(false);

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'g') setMode('grab');
  else if (k === 'c') setMode('cut');
  else if (k === 'r') resetBtn.click();
  else if (k === 's') toggleStudio();
  else if (k === 'w') sim.triggerGust();
  else if (k === 'n') {
    const idx = (STYLES.findIndex((s) => s.id === state.styleId) + 1) % STYLES.length;
    applyStyle(STYLES[idx].id, false);
  } else if (k === 'escape' && !studioEl.hidden) {
    toggleStudio(false);
  }
});

// --- URL Query Presets (great for sharing & verification) ---
function applyQueryParams() {
  const q = new URLSearchParams(window.location.search);
  if (q.has('placement') && PLACEMENTS.some((p) => p.id === q.get('placement'))) {
    state.placement = q.get('placement');
  }
  if (q.has('cutout') && CUTOUT_BY_ID[q.get('cutout')]) {
    state.cutout = q.get('cutout');
  }
  if (q.has('style') && STYLE_BY_ID[q.get('style')]) {
    state.styleId = q.get('style');
    state.dyeId = STYLE_BY_ID[state.styleId].defaultDye || state.dyeId;
    state.model = STYLE_BY_ID[state.styleId].model || state.model;
  }
  if (q.has('dye') && DYE_BY_ID[q.get('dye')]) {
    state.dyeId = q.get('dye');
  }
  if (q.has('weather') && WEATHER_BY_ID[q.get('weather')]) {
    state.weather = q.get('weather');
  }
  if (q.has('model') && ['velvet', 'tension'].includes(q.get('model'))) {
    state.model = q.get('model');
  }
  if (q.has('theme') && ['dark', 'light'].includes(q.get('theme'))) {
    state.themeOverride = q.get('theme');
  }
  if (q.get('studio') === '1') {
    toggleStudio(true);
  }
}

// --- Render Loop ---
function drawWebGL(nowSeconds) {
  const st = activeStyle();
  const geo = sim.packGeometry();

  // Smooth hover transparency (NotchBanner v1.1)
  const targetAlpha = (state.pointerOverCloth && state.hoverFade > 0.01 && !sim.held && pointerAction !== 'cut')
    ? Math.max(0.15, st.alpha * (1 - state.hoverFade))
    : st.alpha;
  state.currentOpacity += (targetAlpha - state.currentOpacity) * 0.14;

  // Upload billiard texture when active
  if (st.shaderId === 27 && billiard.dirty) {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, liveTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, billiard.canvas);
    billiard.dirty = false;
  }

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, geo.uvs, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.DYNAMIC_DRAW);

  const dyeObj = state.dyeId === 'custom' ? null : DYE_BY_ID[state.dyeId];
  const dyeIdx = dyeObj ? dyeObj.idx : 4;
  const tintRgb = dyeObj ? dyeObj.rgb : hexToRgb(state.customHex);

  gl.uniform2f(U.uViewport, viewWidth, viewHeight);
  gl.uniform2f(U.uOrigin, sim.cx, sim.top);
  gl.uniform1f(U.uSize, sim.scale);
  gl.uniform1i(U.uStyle, st.shaderId);
  gl.uniform1i(U.uDye, dyeIdx);
  gl.uniform1i(U.uCutout, activeCutout().shaderId);
  gl.uniform3f(U.uTint, tintRgb[0], tintRgb[1], tintRgb[2]);
  gl.uniform1f(U.uLength, sim.length);
  gl.uniform1f(U.uTail, CUTOUT_TAIL);
  gl.uniform1f(U.uOpacity, state.currentOpacity);
  gl.uniform1f(U.uRepeats, activeStrand().repeats);
  gl.uniform1f(U.uScale, state.scale);
  gl.uniform1f(U.uDetail, state.detail);
  gl.uniform1f(U.uTime, nowSeconds);
  gl.uniform1f(U.uAlive, state.alive ? 1.0 : 0.0);
  gl.uniform1f(U.uSpeed, state.speed);
  gl.uniform1f(U.uThreadDetail, Math.min(1.0, 0.25 + (sim.scale * dpr) / 1400));
  gl.uniform4fv(uHeadsLoc, billiard.heads);

  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.drawElements(gl.TRIANGLES, geo.indexCount, gl.UNSIGNED_INT, 0);
}

// --- Bootstrap ---
buildControls();
applyQueryParams();
ensureClassicStamp('silk');
resize();
window.addEventListener('resize', resize);
applyStyle(state.styleId, true);
fx.setWeather(state.weather);
rebuildMesh();
syncUI();

// Expose clean debug/test hook for verification scripts without polluting UI
window.__mantle = {
  sim, state, applyStyle, setMode, rebuildMesh, toggleStudio,
  cutLine: (x0, y0, x1, y1) => {
    beginCutStroke(sim);
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14));
    let px = x0, py = y0, total = 0;
    for (let i = 1; i <= steps; i++) {
      const nx = x0 + ((x1 - x0) * i) / steps;
      const ny = y0 + ((y1 - y0) * i) / steps;
      total += cutStroke(sim, px, py, nx, ny);
      fx.addBladePoint(nx, ny);
      px = nx; py = ny;
    }
    endCutStroke(sim);
    fx.endBlade();
    sim.cutCount++;
    updateCanvasDatasets();
    return total;
  },
  cutCurve: (pts) => {
    beginCutStroke(sim);
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += cutStroke(sim, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
      fx.addBladePoint(pts[i][0], pts[i][1]);
    }
    endCutStroke(sim);
    fx.endBlade();
    sim.cutCount++;
    updateCanvasDatasets();
    return total;
  },
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let prevTime = 0;
let lag = 0;
let settleFrames = 90;
let fpsFrames = 0;
let fpsTimer = 0;

function animate(nowMs) {
  const dtMs = Math.min(50, nowMs - (prevTime || nowMs));
  prevTime = nowMs;
  lag += dtMs;
  const dt = dtMs * 0.001;
  const nowSec = nowMs * 0.001;

  if (!document.hidden && (!reducedMotion.matches || activePointer !== null || settleFrames > 0)) {
    let steps = 0;
    while (lag >= 1000 / 60 && steps < 3) {
      sim.step();
      lag -= 1000 / 60;
      if (settleFrames > 0) settleFrames--;
      steps++;
    }
    if (activeStyle().shaderId === 27) billiard.step(dt);
    drawWebGL(nowSec);
    const windDir = state.windLevel === 0 ? 0.25 : Math.sign(state.windLevel) * (Math.abs(state.windLevel) === 2 ? 2.2 : 0.85);
    fx.render(dt, nowSec, windDir * state.windScale * activeWeather().windMult);
  } else {
    lag = 0;
  }

  fpsFrames++;
  fpsTimer += dtMs;
  if (fpsTimer >= 500) {
    const fps = Math.round((fpsFrames * 1000) / fpsTimer);
    fpsStatsEl.textContent = `${fps} fps`;
    meshStatsEl.textContent = `${sim.nodes.length} nodes · ${sim.triangles.length} tris · ${sim.cutEdgesCount} splits`;
    fpsFrames = 0;
    fpsTimer = 0;
  }

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
