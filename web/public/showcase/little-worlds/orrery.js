/* Orrery: a reversible puzzle on Z₁₂³. The three gear moves form a unimodular
   matrix, so every target is reachable. BFS measures difficulty, not guesswork. */
const TAU = Math.PI * 2;
const MOD = 12;
export const ORRERY_GEARS = Object.freeze([[1, -1, 0], [0, 1, -1], [-1, 0, 2]].map(Object.freeze));
const mod = n => ((n % MOD) + MOD) % MOD;
const key = a => mod(a[0]) * 144 + mod(a[1]) * 12 + mod(a[2]);
const unkey = n => [Math.floor(n / 144), Math.floor(n / 12) % 12, n % 12];
export const turnOrrery = (state, ring, direction) => state.map((n, i) => mod(n + ORRERY_GEARS[ring][i] * direction));
const distances = new Int8Array(1728).fill(-1);
const queue = new Uint16Array(1728);
queue[0] = 0; distances[0] = 0;
for (let head = 0, tail = 1; head < tail; head++) {
  const at = queue[head], state = unkey(at);
  for (let ring = 0; ring < 3; ring++) for (const direction of [-1, 1]) {
    const next = key(turnOrrery(state, ring, direction));
    if (distances[next] === -1) { distances[next] = distances[at] + 1; queue[tail++] = next; }
  }
}
export const orreryDistance = (state, target) => distances[key(state.map((n, i) => n - target[i]))];
export function solveOrrery(state, target) {
  const route = []; let current = state.slice(), depth = orreryDistance(current, target);
  while (depth > 0) {
    let found = false;
    for (let ring = 0; ring < 3 && !found; ring++) for (const direction of [-1, 1]) {
      const next = turnOrrery(current, ring, direction);
      if (orreryDistance(next, target) === depth - 1) { route.push({ ring, direction }); current = next; depth--; found = true; break; }
    }
    if (!found) throw new Error('Unreachable Orrery state');
  }
  return route;
}
function randomSource(seed) {
  let n = typeof seed === 'number' ? seed >>> 0 : Array.from(String(seed)).reduce((v, c) => Math.imul(v ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => { n += 0x6D2B79F5; let t = n; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const freshSeed = () => globalThis.crypto?.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() ^ Math.floor(Math.random() * 2 ** 32);
export function generateOrrery(seed = freshSeed(), difficulty = 'standard') {
  const random = randomSource(seed), min = difficulty === 'expert' ? 14 : 10, max = difficulty === 'expert' ? 17 : 14;
  const candidates = [];
  for (let n = 0; n < 1728; n++) if (distances[n] >= min && distances[n] <= max && unkey(n).every(Boolean)) candidates.push(n);
  const offset = unkey(candidates[Math.floor(random() * candidates.length)]);
  let target;
  do { target = Array.from({ length: 3 }, () => Math.floor(random() * 12)); }
  while (new Set(target).size < 3 || target.some((v, i) => target.some((q, j) => i !== j && mod(v - q) === 6)));
  const state = target.map((v, i) => mod(v + offset[i]));
  return { seed, state, target, optimal: distances[key(offset)], difficulty };
}
const noise = n => { const x = Math.sin(n * 127.13 + 311.7) * 43758.5453; return x - Math.floor(x); };
const colors = ['#f2ca85', '#92cfc8', '#c6b5e3'];
const faint = ['#f2ca8524', '#92cfc824', '#c6b5e324'];
const names = ['I', 'II', 'III'];
const rules = ['I +1 · II −1', 'II +1 · III −1', 'III +2 · I −1'];
function line(c, x, y, X, Y, color, width = 1) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); }
function circle(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ring(c, x, y, r, color, width = 1) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
function text(c, value, x, y, size, color, align = 'center') { c.fillStyle = color; c.textAlign = align; c.font = `${size}px "DM Sans", sans-serif`; c.fillText(value, x, y); }
function star(c, x, y, radius, color, angle = 0) { c.save(); c.translate(x, y); c.rotate(angle); c.fillStyle = color; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? radius * .22 : radius, a = i * TAU / 8; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); }
function geometry(w, h) { return { cx: w / 2, cy: h / 2, scale: Math.min(w * .44, h * .40), radii: [.45, .69, .93] }; }
function angleAt(x, y, g) { return Math.atan2(x - g.cx, g.cy - y); }
function nearestRing(x, y, g) { const distance = Math.hypot(x - g.cx, y - g.cy) / g.scale; if (distance < .29 || distance > 1.08) return -1; return g.radii.reduce((best, r, i) => Math.abs(distance - r) < Math.abs(distance - g.radii[best]) ? i : best, 0); }
function wrappedAngle(value) { return Math.atan2(Math.sin(value), Math.cos(value)); }

export const orrery = {
  id: 'orrery', title: 'Orrery', subtitle: '', style: 'Coupled celestial gears', tag: 'Puzzle', duration: '10–14 moves',
  instructions: 'Match each star to its hollow diamond. ↑ ↓ select a ring; ← → turn it. Every turn moves two rings. Drag a ring to turn it. Z undoes. Enter reveals one optional next move.',
  hint: 'The gears are coupled: I turns I +1 and II −1; II turns II +1 and III −1; III turns III +2 and I −1. Match all three coloured diamonds simultaneously. A tap only selects; it never moves a star to your pointer.',
  palette: { bg: '#09131e', ink: '#e3dccd', accent: '#e3bf85' },
  create({ complete = () => {}, announce = () => {}, sound = () => {}, seed, difficulty } = {}) {
    const puzzle = generateOrrery(seed, difficulty);
    let state = puzzle.state.slice(), shown = state.slice(), velocity = [0, 0, 0];
    let selected = 0, hovered = -1, moves = 0, won = false, history = [], drag = null;
    let pulses = [0, 0, 0], engagement = 0, direction = 1, hintMove = null, hintLife = 0, finish = 0, particles = [];
    const matched = () => state.reduce((sum, n, i) => sum + (mod(n) === puzzle.target[i] ? 1 : 0), 0);
    const progress = () => `${moves} ${moves === 1 ? 'move' : 'moves'} · ${matched()}/3 aligned · best ${puzzle.optimal}`;
    const announceSelection = () => announce(`Ring ${names[selected]}. Clockwise: ${rules[selected]}. ${progress()}`);
    function turn(dir) {
      if (won) return false;
      history.push({ state: state.slice(), moves, selected });
      const before = state.map((n, i) => mod(n) === puzzle.target[i]);
      state = state.map((n, i) => n + ORRERY_GEARS[selected][i] * dir);
      moves++; direction = dir; engagement = 1; hintMove = null; hintLife = 0;
      sound(138.59 * 2 ** (selected / 4), 'sine', .085, .035);
      state.forEach((n, i) => { if (mod(n) === puzzle.target[i] && !before[i]) { pulses[i] = 1; sound(349.23 * 2 ** (i / 6), 'sine', .2, .025); for (let p = 0; p < 14; p++) particles.push({ ring: i, a: puzzle.target[i] / 12 * TAU, phase: p / 14 * TAU, life: 1 }); } });
      announce(progress());
      if (matched() === 3) { won = true; complete({ title: 'Constellation resolved.', detail: `${moves} moves · optimal ${puzzle.optimal}${moves === puzzle.optimal ? ' · exact' : ''}`, moves, optimal: puzzle.optimal, seed: puzzle.seed }); }
      return true;
    }
    function hint() {
      if (won) return null;
      hintMove = solveOrrery(state, puzzle.target)[0]; hintLife = 8;
      if (hintMove) { selected = hintMove.ring; announce(`One move: ring ${names[selected]}, ${hintMove.direction > 0 ? 'clockwise' : 'counterclockwise'}. Nothing moved.`); }
      return hintMove && { ...hintMove };
    }
    return {
      getProgress: progress,
      getHud: () => ({ moves, matched: matched(), optimal: puzzle.optimal, selected, rule: rules[selected], positions: state.map(mod), targets: puzzle.target.slice(), hint: hintMove && { ...hintMove }, won }),
      getState: () => ({ state: state.map(mod), target: puzzle.target.slice(), seed: puzzle.seed, optimal: puzzle.optimal, moves, selected, won }),
      hint,
      undo() { const previous = history.pop(); if (!previous || won) return false; state = previous.state; moves = previous.moves; selected = previous.selected; hintMove = null; hintLife = 0; engagement = 1; pulses = [0, 0, 0]; announce(progress()); return true; },
      input(k) { if (won) return; if (k === 'ArrowUp') { selected = mod(selected + 2) % 3; hintMove = null; announceSelection(); } else if (k === 'ArrowDown') { selected = (selected + 1) % 3; hintMove = null; announceSelection(); } else if (k === 'ArrowLeft' || k === 'ArrowRight') turn(k === 'ArrowRight' ? 1 : -1); else if (k === 'Enter' || k === 'KeyH') hint(); },
      pointer(x, y, w, h) { if (won) return; const g = geometry(w, h), ring = nearestRing(x, y, g); if (ring < 0) return; selected = ring; hintMove = null; drag = { a: angleAt(x, y, g), sum: 0 }; announceSelection(); },
      pointerMove(x, y, w, h) { if (!drag || won) return; const a = angleAt(x, y, geometry(w, h)); drag.sum += wrappedAngle(a - drag.a); drag.a = a; const notch = TAU / MOD; while (Math.abs(drag.sum) >= notch * .72) { const dir = Math.sign(drag.sum); turn(dir); drag.sum -= notch * dir; if (won) break; } },
      pointerUp() { drag = null; },
      hover(x, y, w, h) { hovered = Number.isFinite(x) && Number.isFinite(y) ? nearestRing(x, y, geometry(w, h)) : -1; },
      draw(c, w, h, t, dt) {
        const reduced = dt === 0, d = reduced ? 0 : Math.min(dt || .016, .04), g = geometry(w, h), { cx, cy, scale: s } = g;
        c.fillStyle = '#09131e'; c.fillRect(0, 0, w, h);
        const light = c.createRadialGradient(cx - s * .15, cy - s * .2, 0, cx, cy, s * 1.3); light.addColorStop(0, '#172936'); light.addColorStop(.7, '#0d1c29'); light.addColorStop(1, '#09131e'); c.fillStyle = light; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 130; i++) { const a = .09 + noise(i + 2) * .22; circle(c, noise(i) * w, noise(i + 333) * h, i % 21 === 0 ? 1 : .55, `rgba(198,215,224,${a})`); }
        // A fixed engraved limb grounds the moving gear train.
        ring(c, cx, cy, s * 1.035, '#47616b66', .6); ring(c, cx, cy, s * 1.052, '#61707933', .5);
        for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, len = i % 10 === 0 ? .026 : .012; line(c, cx + Math.sin(a) * s * 1.02, cy - Math.cos(a) * s * 1.02, cx + Math.sin(a) * s * (1.02 - len), cy - Math.cos(a) * s * (1.02 - len), i % 10 === 0 ? '#809096' : '#344956', .65); }
        for (let j = 0; j < 3; j++) {
          if (reduced) { shown[j] = state[j]; velocity[j] = 0; } else { velocity[j] += (state[j] - shown[j]) * 160 * d; velocity[j] *= Math.exp(-22 * d); shown[j] += velocity[j] * d; }
          const r = s * g.radii[j], yes = mod(state[j]) === puzzle.target[j], active = selected === j, hover = hovered === j, moving = ORRERY_GEARS[selected][j] !== 0;
          pulses[j] = Math.max(0, pulses[j] - d * 1.3);
          ring(c, cx, cy, r, active ? colors[j] : hover ? '#b4c4cb' : '#607784', active ? 1.2 : .55);
          ring(c, cx, cy, r - s * .023, active ? faint[j] : '#33475166', .7);
          if (active || hover) { c.strokeStyle = active ? faint[j] : '#b4c4cb12'; c.lineWidth = s * .04; c.beginPath(); c.arc(cx, cy, r - s * .005, 0, TAU); c.stroke(); }
          // Teeth rotate with the actual gear; the target markers stay on the plate.
          for (let i = 0; i < 72; i++) { const a = i / 72 * TAU + shown[j] / 12 * TAU, long = i % 6 === 0; line(c, cx + Math.sin(a) * (r - (long ? 6 : 3)), cy - Math.cos(a) * (r - (long ? 6 : 3)), cx + Math.sin(a) * (r + (long ? 5 : 2)), cy - Math.cos(a) * (r + (long ? 5 : 2)), active ? '#adbbbe99' : '#70848d66', long ? .8 : .5); }
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; circle(c, cx + Math.sin(a) * r, cy - Math.cos(a) * r, 1.3, '#b5c2c566'); }
          const ta = puzzle.target[j] / 12 * TAU, tx = cx + Math.sin(ta) * r, ty = cy - Math.cos(ta) * r;
          c.save(); c.translate(tx, ty); c.rotate(ta + Math.PI / 4); c.fillStyle = '#0d1d29'; c.fillRect(-6, -6, 12, 12); c.strokeStyle = colors[j]; c.lineWidth = yes ? 1.8 : 1; c.strokeRect(-6, -6, 12, 12); c.restore();
          if (pulses[j] > 0 && !reduced) ring(c, tx, ty, 9 + (1 - pulses[j]) * 29, `${colors[j]}${Math.floor(pulses[j] * 160).toString(16).padStart(2, '0')}`, .8);
          const a = shown[j] / 12 * TAU, x = cx + Math.sin(a) * r, y = cy - Math.cos(a) * r;
          if (Math.abs(velocity[j]) > .08 && !reduced) { c.strokeStyle = `${colors[j]}44`; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, a - Math.PI / 2 - Math.sign(velocity[j]) * .15, a - Math.PI / 2, velocity[j] < 0); c.stroke(); }
          const glow = c.createRadialGradient(x, y, 0, x, y, 19); glow.addColorStop(0, `${colors[j]}55`); glow.addColorStop(1, `${colors[j]}00`); c.fillStyle = glow; c.fillRect(x - 19, y - 19, 38, 38);
          star(c, x, y, active ? 9 : 7, colors[j], Math.PI / 4); circle(c, x, y, 2.2, '#fff7df');
          // A ghost notch previews the precise coupled step, never an absolute snap.
          if (!won && moving) { const dir = hintMove ? hintMove.direction : direction, future = (state[j] + ORRERY_GEARS[selected][j] * dir) / 12 * TAU, fx = cx + Math.sin(future) * r, fy = cy - Math.cos(future) * r; ring(c, fx, fy, 3.5, `${colors[j]}66`, .7); }
          // Engraved ring names occupy their own safe area between radial tracks.
          text(c, names[j], cx + 12, cy - r + 17, Math.max(9, s * .035), active ? colors[j] : '#8d9fa7', 'left');
          if (moving && engagement > .02 && !reduced) { const sign = ORRERY_GEARS[selected][j] * direction, begin = Math.PI * .13, end = begin + Math.min(1, engagement) * .42 * Math.sign(sign); c.strokeStyle = `${colors[j]}${Math.floor(engagement * 120).toString(16).padStart(2, '0')}`; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r - 5, begin, end, sign < 0); c.stroke(); }
        }
        // Precision brass hub and three honest gear relationships.
        const hub = s * .19, brass = c.createLinearGradient(cx - hub, cy - hub, cx + hub, cy + hub); brass.addColorStop(0, '#c1a879'); brass.addColorStop(.3, '#72644e'); brass.addColorStop(.7, '#322f2a'); brass.addColorStop(1, '#8d7956'); circle(c, cx, cy, hub, brass); ring(c, cx, cy, hub - 3, '#e5cc9844', .6); ring(c, cx, cy, hub * .64, '#baa47b88', .6);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + shown[selected] * TAU / 12; line(c, cx + Math.sin(a) * hub * .75, cy - Math.cos(a) * hub * .75, cx + Math.sin(a) * hub * .89, cy - Math.cos(a) * hub * .89, '#e0c18a77', .7); }
        text(c, names[selected], cx, cy + s * .022, Math.max(12, s * .071), '#f2ddb4');
        const labelSize = Math.max(10, Math.min(12, s * .048));
        text(c, hintMove ? `${names[hintMove.ring]} · ${hintMove.direction > 0 ? 'clockwise' : 'counterclockwise'}` : rules[selected], cx, cy + s * 1.16, labelSize, hintMove ? colors[selected] : '#a6b6bd');
        if (hintMove) { hintLife -= d; if (hintLife <= 0) hintMove = null; }
        engagement = Math.max(0, engagement - d * 2.4);
        if (won) { finish = Math.min(1, finish + (d || 1) * 1.5); const coords = g.radii.map((r, j) => [cx + Math.sin(puzzle.target[j] * TAU / 12) * s * r, cy - Math.cos(puzzle.target[j] * TAU / 12) * s * r]); c.strokeStyle = '#f0dab78c'; c.lineWidth = 1; c.beginPath(); coords.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke(); if (!reduced && finish < 1) ring(c, cx, cy, s * (finish * 1.05), `rgba(238,219,178,${(1 - finish) * .5})`, 1); }
        for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.life -= d * 1.4; if (p.life <= 0 || reduced) { particles.splice(i, 1); continue; } const r = s * g.radii[p.ring], travel = (1 - p.life) * 28; circle(c, cx + Math.sin(p.a) * r + Math.sin(p.phase) * travel, cy - Math.cos(p.a) * r + Math.cos(p.phase) * travel, p.life * 1.3, `${colors[p.ring]}${Math.floor(p.life * 210).toString(16).padStart(2, '0')}`); }
      }
    };
  }
};
