// Stable fluids on the GPU (Stam 1999, as in GPU Gems ch. 38): advect, curl, vorticity confinement,
// divergence, Jacobi pressure, gradient subtraction. Velocity is in sim cells per second.

export const VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
`

/** Value noise + fbm, shared by the nebula target and the renderer. */
export const NOISE = `
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + vec2(1.7, 9.2); a *= 0.5; }
  return s / 0.97;
}
`

// Supernova shock, snowplow style: a 2D source (strength Q, uv²/s) whose push stops at the front R.
// Inside, gas rushes out and thins (positive divergence); at the front it piles into a bright shell.
export const PUSH = `
uniform vec4 uPush;
uniform float uAspect, uSimH;
float pushSpeed(float r) {
  return uPush.z * r / (r * r + 0.0004) * (1.0 - smoothstep(uPush.w - 0.01, uPush.w + 0.03, r));
}
vec2 push(vec2 uv) {
  if (uPush.z <= 0.0) return vec2(0.0);
  vec2 p = (uv - uPush.xy) * vec2(uAspect, 1.0);
  float r = length(p) + 1e-4;
  return p / r * pushSpeed(r) * uSimH;
}
float pushDiv(vec2 uv) {
  if (uPush.z <= 0.0) return 0.0;
  float r = length((uv - uPush.xy) * vec2(uAspect, 1.0)) + 1e-4, h = 0.004;
  return pushSpeed(r) / r + (pushSpeed(r + h) - pushSpeed(max(r - h, 1e-4))) / (2.0 * h);
}
`

export const ADVECT = HEAD + PUSH + `
uniform sampler2D uVel, uSrc;
uniform vec2 uTexel;
uniform float uDt, uDiss;
void main() {
  vec2 v = texture(uVel, vUv).xy + push(vUv);
  o = texture(uSrc, vUv - uDt * v * uTexel) / (1.0 + uDiss * uDt);
}`

// Dye: r = glowing gas, g = dust, b = heat. MacCormack correction on top of the plain advection
// (uHat): semi-Lagrangian alone smears filaments into fog within seconds; the correction, clamped to the
// source neighbourhood, keeps them sharp. Gas and dust relax slowly toward a drifting nebula shape.
export const ADVECT_DYE = HEAD + PUSH + `
uniform sampler2D uVel, uSrc, uHat, uShape;
uniform vec2 uTexel, uDyeTexel;
uniform float uDt, uRelax;
uniform vec4 uDiss;
void main() {
  vec2 v = (texture(uVel, vUv).xy + push(vUv)) * uDt * uTexel;
  vec4 hat = texture(uHat, vUv);
  vec4 d = hat + 0.5 * (texture(uSrc, vUv) - texture(uHat, vUv + v));
  vec2 c = (floor((vUv - v) / uDyeTexel - 0.5) + 0.5) * uDyeTexel;
  vec4 a = texture(uSrc, c), b = texture(uSrc, c + vec2(uDyeTexel.x, 0.0));
  vec4 e = texture(uSrc, c + vec2(0.0, uDyeTexel.y)), f = texture(uSrc, c + uDyeTexel);
  d = clamp(d, min(min(a, b), min(e, f)), max(max(a, b), max(e, f))) / (1.0 + uDiss * uDt);
  d *= exp(clamp(-pushDiv(vUv) * uDt, -0.25, 0.25));
  d.rg = mix(d.rg, texture(uShape, vUv).rg, 1.0 - exp(-uRelax * uDt));
  o = min(d, vec4(2.5));
}`

// The nebula's resting shape: domain-warped fbm gas, ridged dust lanes, a wind-blown cavity around
// the star, and a calmer zone where the page text sits.
export const SHAPE = HEAD + NOISE + `
uniform float uAspect, uTime;
uniform vec2 uStar;
uniform vec4 uCalm;
void main() {
  vec2 p = vUv * vec2(uAspect, 1.0) * 2.0;
  float t = uTime * 0.012;
  vec2 w = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t)));
  // fbm sits near 0.5 ± 0.12: thresholds hug that band, or everything is evenly grey
  float env = smoothstep(0.45, 0.66, fbm(p * 0.33 + w * 0.5 + 3.0));
  float g = fbm(p * 1.1 + 1.9 * w + vec2(t * 0.6, 0.0));
  float gas = smoothstep(0.52, 0.72, g) * (0.15 + 1.1 * env);
  float ridge = 1.0 - abs(2.0 * fbm(p * 1.3 + 2.6 * w.yx + 3.1) - 1.0);
  float dust = smoothstep(0.9, 0.99, ridge) * smoothstep(0.5, 0.64, fbm(p * 0.8 - w + 7.0)) * 1.4;
  dust += smoothstep(0.6, 0.76, fbm(p * 0.7 + w * 0.8 + 11.0)) * (0.3 + env);
  float ds = length((vUv - uStar) * vec2(uAspect, 1.0));
  gas *= mix(0.25, 1.0, smoothstep(0.04, 0.22, ds));
  dust *= smoothstep(0.03, 0.16, ds);
  float calm = mix(0.32, 1.0, smoothstep(uCalm.z, uCalm.w, dot(vUv, uCalm.xy)));
  o = vec4(gas * calm * 1.15, dust * mix(0.6, 1.0, calm) * 1.3, 0.0, 1.0);
}`

export const CURL = HEAD + `
uniform sampler2D uVel;
uniform vec2 uTexel;
void main() {
  float L = texture(uVel, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVel, vUv + vec2(uTexel.x, 0.0)).y;
  float T = texture(uVel, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uVel, vUv - vec2(0.0, uTexel.y)).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`

// Vorticity confinement plus a slow divergence-free "breathing" force so the gas never settles.
export const VORTICITY = HEAD + `
uniform sampler2D uVel, uCurl;
uniform vec2 uTexel;
uniform float uCurlK, uDt, uTime, uNoiseK, uAspect;
vec2 breathe(vec2 uv) {
  vec2 p = uv * vec2(uAspect, 1.0), v = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 k = vec2(cos(fi * 2.4 + 0.4), sin(fi * 2.4 + 0.4)) * (2.2 + fi * 1.4);
    v += vec2(k.y, -k.x) * cos(dot(k, p) + uTime * (0.09 + 0.04 * fi) + fi * 1.7) / dot(k, k);
  }
  return v;
}
void main() {
  float L = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  f = f / (length(f) + 1e-4) * uCurlK * C;
  f.y = -f.y;
  vec2 v = texture(uVel, vUv).xy + (f + uNoiseK * breathe(vUv)) * uDt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`

export const DIVERGENCE = HEAD + `
uniform sampler2D uVel;
uniform vec2 uTexel;
void main() {
  vec2 C = texture(uVel, vUv).xy;
  vec2 l = vUv - vec2(uTexel.x, 0.0), r = vUv + vec2(uTexel.x, 0.0);
  vec2 t = vUv + vec2(0.0, uTexel.y), b = vUv - vec2(0.0, uTexel.y);
  float L = l.x < 0.0 ? -C.x : texture(uVel, l).x;
  float R = r.x > 1.0 ? -C.x : texture(uVel, r).x;
  float T = t.y > 1.0 ? -C.y : texture(uVel, t).y;
  float B = b.y < 0.0 ? -C.y : texture(uVel, b).y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`

export const SCALE = HEAD + `
uniform sampler2D uSrc;
uniform float uK;
void main() { o = texture(uSrc, vUv) * uK; }`

export const PRESSURE = HEAD + `
uniform sampler2D uP, uDiv;
uniform vec2 uTexel;
void main() {
  float L = texture(uP, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uP, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uP, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uP, vUv - vec2(0.0, uTexel.y)).x;
  o = vec4((L + R + B + T - texture(uDiv, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`

export const GRADIENT = HEAD + `
uniform sampler2D uP, uVel;
uniform vec2 uTexel;
void main() {
  float L = texture(uP, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uP, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uP, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uP, vUv - vec2(0.0, uTexel.y)).x;
  o = vec4(texture(uVel, vUv).xy - vec2(R - L, T - B), 0.0, 1.0);
}`

// Up to 8 gaussian splats in one pass (idle hands, cursor, supernova).
export const SPLAT = HEAD + `
uniform sampler2D uSrc;
uniform int uCount;
uniform vec4 uPt[8];
uniform vec4 uVal[8];
uniform float uAspect;
void main() {
  vec4 c = texture(uSrc, vUv);
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    vec2 p = (vUv - uPt[i].xy) * vec2(uAspect, 1.0);
    c += exp(-dot(p, p) / uPt[i].z) * uVal[i];
  }
  o = c;
}`
