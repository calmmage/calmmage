// The mantle's light: fine threads lit as hair fibres (Kajiya–Kay) along warp and weft, a faint satin
// membrane between them, back light glowing through the gauze, and star knots at the crossings.
// Everything is additive light, so overlapping folds brighten like real sheer silk against the night.

const LIGHT = `
const vec3 KEY = vec3(0.74, 0.86, 1.0);
const vec3 FILL = vec3(0.07, 0.16, 0.42);
const vec3 RIM = vec3(1.0, 0.58, 0.28);
const vec3 THREAD = vec3(0.24, 0.48, 0.98);
const vec3 SHEEN = vec3(1.0, 0.8, 0.56);
uniform vec3 uEye, uKey, uBack;
uniform float uTime, uHem, uFog, uFogStart;
float fiber(vec3 T, vec3 L) { float c = dot(T, L); return sqrt(max(0.0, 1.0 - c * c)); }
float hem(vec2 uv) {
  // The lower hem dissolves into the night in an uneven, frayed line.
  float edge = 1.0 - uHem + 0.07 * sin(uv.x * 37.0) * sin(uv.x * 11.0 + 1.3);
  return 1.0 - smoothstep(edge - uHem * 0.55, edge, uv.y);
}
float fog(float depth) { return exp(-max(0.0, depth - uFogStart) * uFog); }
`

export const clothVert = `
precision highp float;
attribute vec3 pos, tu, tv;
attribute vec2 uv;
uniform mat4 uView, uProj;
varying vec3 vPos, vTu, vTv;
varying vec2 vUv;
varying float vDepth;
void main() {
  vPos = pos; vTu = tu; vTv = tv; vUv = uv;
  vec4 vp = uView * vec4(pos, 1.0);
  vDepth = -vp.z;
  gl_Position = uProj * vp;
}`

export const clothFrag = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vPos, vTu, vTv;
varying vec2 vUv;
varying float vDepth;
uniform vec2 uGrid;
uniform float uThread, uGain;
${LIGHT}
float threads(float g, float fw) {
  float d = abs(fract(g + 0.5) - 0.5) / max(fw, 1e-5);
  float cov = clamp(uThread * 0.5 - d + 0.5, 0.0, 1.0);
  float mean = clamp(uThread * fw, 0.0, 1.0);
  return mix(cov, mean, smoothstep(0.08, 0.32, fw));
}
float h1(float x) { return fract(sin(x * 127.1 + 3.7) * 43758.5453); }
// Light running along a thread: one comet per chosen thread, its own speed and phase.
// g: position along the thread in cells, id: which thread, n: thread length in cells, dir: +1 / -1.
float comet(float g, float id, float n, float dir, float share) {
  float h = h1(id);
  if (h > share) return 0.0;
  float c = fract(h * 17.3 + uTime * (0.018 + 0.03 * fract(h * 91.7))) * (n + 24.0) - 12.0;
  float d = (g - (dir > 0.0 ? c : n - c)) * dir;
  return d < 0.0 ? exp(d * 0.45) : exp(-d * d * 2.0);
}
vec3 litThread(vec3 T, vec3 H, vec3 Hb, float through, float lit) {
  float f = fiber(T, H);
  float broad = pow(f, 12.0) * 0.07;
  float sharp = pow(f, 90.0) * 1.8;
  float rim = pow(fiber(T, Hb), 24.0);
  return THREAD * 0.012 + (KEY * (0.02 * fiber(T, uKey) + broad) + mix(KEY, SHEEN, 0.55) * sharp) * lit + RIM * rim * (0.015 + 0.9 * through);
}
void main() {
  vec3 T1 = normalize(vTu), T2 = normalize(vTv);
  vec3 N = normalize(cross(T1, T2));
  vec3 V = normalize(uEye - vPos);
  float facing = dot(N, V);
  if (facing < 0.0) { N = -N; facing = -facing; }
  vec3 H = normalize(uKey + V);
  vec3 Hb = normalize(uBack + V);
  float through = pow(max(0.0, dot(-V, uBack)), 6.0);
  float graze = 1.0 - facing;

  // Satin membrane: wrapped key, cold fill from below, a moving sheen line, warm glow through the folds.
  float ndl = dot(N, uKey);
  vec3 film = KEY * (abs(ndl) * 0.004 + pow(max(dot(N, H), 0.0), 90.0) * 0.08)
    + FILL * (0.5 - 0.5 * N.y) * 0.012
    + KEY * (pow(fiber(T1, H), 120.0) + pow(fiber(T2, H), 120.0)) * 0.025
    + RIM * (pow(graze, 4.0) * 0.015 + through * graze * 0.08);

  vec2 g = vUv * uGrid;
  vec2 fw = fwidth(g);
  float warp = threads(g.y, fw.y);
  float weft = threads(g.x, fw.x);
  float lit = 0.35 + 0.65 * abs(ndl);
  // A finer weave between the net's threads shows up only where the cloth comes close.
  vec2 g3 = g * 3.0;
  vec2 fw3 = fwidth(g3);
  float near = 1.0 - smoothstep(0.12, 0.3, max(fw3.x, fw3.y));
  warp += threads(g3.y, fw3.y) * 0.28 * near;
  weft += threads(g3.x, fw3.x) * 0.28 * near;
  vec3 col = film + warp * litThread(T1, H, Hb, through, lit) + weft * litThread(T2, H, Hb, through, lit) * 0.8;
  // Many small movers: sparks travel the warp into the distance and drip down the weft.
  float wc = threads(g.y, fw.y), fc = threads(g.x, fw.x);
  float sparkW = comet(g.x, floor(g.y + 0.5), uGrid.x, -1.0, 0.18);
  float sparkF = comet(g.y, floor(g.x + 0.5) + 500.0, uGrid.y, 1.0, 0.07);
  col += (wc * sparkW * vec3(0.55, 0.8, 1.0) + fc * sparkF * mix(vec3(0.55, 0.8, 1.0), SHEEN, 0.6)) * 1.8;
  // Distance: the far mantle cools and thins into the night (the text sits over it).
  float f = fog(vDepth);
  col = mix(col * vec3(0.55, 0.75, 1.15), col, f) * f;
  gl_FragColor = vec4(col * uGain * hem(vUv), 1.0);
}`

export const knotVert = `
precision highp float;
attribute vec3 pos, tu, tv;
attribute vec2 uv;
uniform mat4 uView, uProj;
uniform float uPx;
varying vec3 vCol;
varying float vFlare;
${LIGHT}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec4 vp = uView * vec4(pos, 1.0);
  float depth = -vp.z;
  gl_Position = uProj * vp;
  vec3 N = normalize(cross(tu, tv));
  vec3 V = normalize(uEye - pos);
  if (dot(N, V) < 0.0) N = -N;
  float glint = pow(max(dot(N, normalize(uKey + V)), 0.0), 24.0);
  float r = hash(uv * vec2(517.3, 293.1));
  float star = pow(r, 30.0);
  float tw = 0.6 + 0.4 * sin(uTime * (0.9 + r * 2.7) + r * 50.0);
  float b = 0.03 + 1.6 * glint + 3.5 * star * tw;
  vec3 tint = mix(vec3(0.62, 0.8, 1.0), vec3(1.0, 0.78, 0.55), step(0.92, fract(r * 13.0)));
  vCol = tint * b * fog(depth) * hem(uv);
  vFlare = star * tw;
  gl_PointSize = clamp(uPx * (1.4 + 7.0 * star + 2.5 * glint) * 16.0 / depth, 1.0, 64.0);
}`

/** Pins: the few big stars the mantle hangs from. */
export const pinVert = `
precision highp float;
attribute vec3 pos;
attribute float seed;
uniform mat4 uView, uProj;
uniform float uPx, uTime;
varying vec3 vCol;
varying float vFlare;
void main() {
  vec4 vp = uView * vec4(pos, 1.0);
  gl_Position = uProj * vp;
  float tw = 0.85 + 0.15 * sin(uTime * 1.3 + seed * 7.0);
  vCol = vec3(0.85, 0.92, 1.0) * 2.2 * tw;
  vFlare = 1.0;
  gl_PointSize = clamp(uPx * 30.0 * 16.0 / -vp.z, 6.0, 96.0);
}`

export const knotFrag = `
precision highp float;
varying vec3 vCol;
varying float vFlare;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 18.0) + exp(-r2 * 5.0) * 0.18;
  float rays = exp(-abs(c.x) * 10.0) * exp(-c.y * c.y * 90.0) + exp(-abs(c.y) * 10.0) * exp(-c.x * c.x * 90.0);
  float a = (core + rays * 0.7 * vFlare) * (1.0 - smoothstep(0.55, 1.0, r2));
  gl_FragColor = vec4(vCol * a, 1.0);
}`
