// "Pillar field": an endless grid of boxes in coordinated motion under a glowing star sky; now and then
// a front turns the city into a glowing CAD carcass and rebuilds it.
// Exact 2D grid traversal (DDA) + analytic ray-box hits in each pillar's own turned frame: WebGL1-compatible.
import {carcassGlsl} from "./shader-carcass"
import {fieldGlsl} from "./shader-field"
import {skyGlsl} from "./shader-sky"

export const vertexSource = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const head = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uRo;
uniform vec3 uFwd;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec2 uPtr;     // ripple centre on the ground (cell coords)
uniform float uPtrAmp; // 0..1, fades after the pointer stops
uniform vec4 uSwA;     // clock sweep: origin xz, age s, on
uniform vec4 uSwB;     // click sweep (lab)
uniform float uText;   // how much to quiet the carcass where page text sits: 1 hero, lower on the lab page

const float HMAX = 3.6;
const float HALF = 0.34;
float uPix;            // radians per rendered pixel, set in main
float gCalm;           // 1 in the text zone (upper left on wide screens, lower half on tall): calmer there
float gText;           // the hero's text column (left on wide screens, lower half on tall)

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
`

const body = `
vec2 boxHit(vec3 ro, vec3 inv, vec3 bmin, vec3 bmax, out vec3 nIn, out vec3 nOut) {
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tn = max(max(tmin.x, tmin.y), tmin.z);
  float tf = min(min(tmax.x, tmax.y), tmax.z);
  vec3 s = -sign(inv);
  nIn = tmin.x >= tn ? vec3(s.x, 0.0, 0.0) : (tmin.y >= tn ? vec3(0.0, s.y, 0.0) : vec3(0.0, 0.0, s.z));
  nOut = tmax.x <= tf ? vec3(-s.x, 0.0, 0.0) : (tmax.y <= tf ? vec3(0.0, -s.y, 0.0) : vec3(0.0, 0.0, -s.z));
  return vec2(tn, tf);
}

vec3 shade(vec3 pl, vec3 nl, vec3 n, vec2 cell, vec3 st, float hw, float dist) {
  vec3 key = normalize(vec3(-0.5, 0.75, 0.35));
  vec3 base = vec3(0.045, 0.065, 0.12);
  vec3 col = base * (0.35 + 0.9 * max(dot(n, key), 0.0));
  float h = st.z;
  float cut = 1.0 - smoothstep(st.x - 0.04, st.x - 0.01, st.z);   // 1 while the front is cutting this pillar
  float pl0 = pulse(cell, uTime);
  if (nl.y > 0.5) {
    float hot = clamp(h / 3.0, 0.0, 1.0) * mix(0.5, 1.0, smoothstep(5.0, 15.0, dist)); // near tops never blobs
    vec3 glow = mix(vec3(0.05, 0.25, 0.55), vec3(0.35, 0.9, 1.0), hot);
    glow = mix(glow, vec3(1.0, 0.75, 0.45), pl0);
    float edge = smoothstep(hw - 0.04, hw, max(abs(pl.x), abs(pl.z)));
    col += glow * (0.14 + (1.3 - 0.35 * gCalm) * hot * hot + 3.0 * pl0) + glow * edge * (0.5 + 1.2 * hot);
    // section cut, drawn like a CAD section: dark fill, hatching, bright outline
    float hatch = 1.0 - smoothstep(0.012, 0.03, abs(fract((pl.x + pl.z) * 6.0) - 0.5) / 6.0);
    col = mix(col, vec3(0.02, 0.025, 0.045) + WIRE * (0.45 * hatch + 1.5 * edge), cut);
  } else {
    float u = abs(nl.x) > 0.5 ? pl.z : pl.x;
    vec2 w = vec2(floor(u * 4.0), floor(pl.y * 5.0));
    vec2 f = vec2(fract(u * 4.0), fract(pl.y * 5.0));
    float lit = step(0.86, hash21(cell * 7.0 + w + floor(uTime * 0.25 + hash21(cell) * 9.0)));
    float win = step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.7) * step(pl.y, h - 0.12);
    vec3 warm = hash21(cell + w * 1.7) > 0.5 ? vec3(1.0, 0.62, 0.28) : vec3(0.45, 0.8, 1.0);
    col += warm * lit * win * 0.9;
    col += vec3(0.08, 0.35, 0.55) * smoothstep(h - 0.25, h, pl.y) * 0.5;
    col += vec3(1.0, 0.6, 0.3) * pl0 * smoothstep(0.0, h, pl.y) * 0.9;
    col += WIRE * cut * exp(-(h - pl.y) * 16.0) * 0.9;
  }
  return col;
}

vec3 render(vec3 ro, vec3 rd) {
  float t = 0.0;
  if (ro.y > HMAX) {
    if (rd.y >= 0.0) return sky(rd);
    t = (ro.y - HMAX) / -rd.y;
  }
  float tGround = rd.y < 0.0 ? -ro.y / rd.y : 1e9;
  vec3 invW = 1.0 / (rd + vec3(1e-5));
  vec3 p = ro + rd * t;
  vec2 cell = floor(p.xz);
  vec2 stepDir = sign(rd.xz);
  vec2 delta = abs(invW.xz);
  vec2 side = (stepDir * (cell - p.xz) + stepDir * 0.5 + 0.5) * delta + t;
  vec3 glow = vec3(0.0);
  for (int i = 0; i < 90; i++) {
    vec4 geo; vec3 st;
    pillar(cell, uTime, geo, st);
    float cs = cos(geo.w), sn = sin(geo.w);
    vec2 cc = cell + 0.5 + geo.xy;
    vec2 ol = rotL(ro.xz - cc, cs, sn);
    vec2 dl = rotL(rd.xz, cs, sn);
    vec3 rol = vec3(ol.x, ro.y, ol.y);
    vec3 rdl = vec3(dl.x, rd.y, dl.y);
    vec3 inv = 1.0 / (rdl + vec3(1e-5));
    float hw = geo.z;
    vec3 nI, nO;
    float tSolid = 1e9;
    vec3 nS = vec3(0.0);
    if (st.z > 0.02) {
      vec2 hs = boxHit(rol, inv, vec3(-hw, 0.0, -hw), vec3(hw, st.z, hw), nI, nO);
      if (hs.x < hs.y && hs.y > 0.0 && hs.x < tGround) { tSolid = hs.x; nS = nI; }
    }
    if (st.y > 0.01) {
      vec2 hc = boxHit(rol, inv, vec3(-hw, 0.0, -hw), vec3(hw, st.x, hw), nI, nO);
      float lim = min(tSolid, tGround);
      if (hc.x < hc.y && hc.y > 0.0 && hc.x < lim) {
        float fog = exp(-hc.x * 0.05) * st.y;
        float lod = clamp(hw / (hc.x * uPix * 6.0), 0.0, 1.0);
        float g = boxLines(rol + rdl * hc.x, nI, hw, st.x, hc.x, rdl, 0.0);
        if (hc.y < lim) g += boxLines(rol + rdl * hc.y, nO, hw, st.x, hc.y, rdl, 1.0);
        glow += WIRE * fog * (1.0 - 0.55 * gText) * (g * lod * 0.6 + (0.03 + 0.08 * (1.0 - lod)) * (min(hc.y, lim) - hc.x));
      }
    }
    if (tSolid < 1e8) {
      vec3 pl = rol + rdl * tSolid;
      vec2 nw = rotW(nS.xz, cs, sn);
      vec3 n = vec3(nw.x, nS.y, nw.y);
      vec3 c = shade(pl, nS, n, cell, st, hw, tSolid);
      return mix(skyBase(rd), c, exp(-tSolid * 0.055)) + glow;
    }
    float tNext = min(side.x, side.y);
    if (tNext > tGround || tNext > 70.0) break;
    if (rd.y > 0.0 && ro.y + rd.y * tNext > HMAX) return sky(rd) + glow;
    if (side.x < side.y) { side.x += delta.x; cell.x += stepDir.x; }
    else { side.y += delta.y; cell.y += stepDir.y; }
  }
  if (tGround < 1e8) {
    vec3 gp = ro + rd * tGround;
    return mix(skyBase(rd), ground(gp, tGround, rd), exp(-tGround * 0.055)) + glow;
  }
  return skyBase(rd) + glow;
}

void main() {
  uPix = 2.0 / (uRes.y * 1.6);
  vec2 sn = gl_FragCoord.xy / uRes;
  gCalm = uRes.x > uRes.y ? (1.0 - smoothstep(0.38, 0.55, sn.x)) * smoothstep(0.5, 0.68, sn.y) : 1.0 - smoothstep(0.4, 0.56, sn.y);
  gText = uText * (uRes.x > uRes.y ? 1.0 - smoothstep(0.3, 0.6, sn.x) : gCalm);
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 rd = normalize(uFwd * 1.6 + uRight * uv.x + uUp * uv.y);
  vec3 col = render(uRo, rd);
  col = 1.0 - exp(-col * 1.35);
  col = pow(col, vec3(0.92));
  gl_FragColor = vec4(col, 1.0);
}
`

export const fragmentSource = head + skyGlsl + fieldGlsl + carcassGlsl + body
