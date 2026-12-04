// WebGL2 GLSL 300 es Shaders for The Mantle / Banner Studio
// Ports NotchBanner v1.0–v1.4 + Nov 24–28 Metal shaders:
// 4K micro-pile velvet, damask, gold cutout braid, Open Net, Grid Cloth,
// Gold Twill, Silver Herringbone, Chainmail, Overlapping Scales, Bullion Sunburst,
// Brushed Steel, Hammered Copper, Rose Window, Dalle de Verre, Dichroic Fins,
// Alive 8K Math Notebook, Live Julia/Mandelbrot/Koch Fractals, Poincaré Hyperbolic Atlas,
// Chladni Resonance Plates, Penrose Quasicrystal, and Live Billiard Caustics.

import { PROJ_ZX, PROJ_ZY } from './sim.js';

export const VERTEX_SHADER = `#version 300 es
precision highp float;

in vec3 aPos;
in vec3 aNorm;
in vec2 aUv;

uniform vec2 uViewport;
uniform vec2 uOrigin;
uniform float uSize;

out vec3 vNorm;
out vec2 vUv;
out float vDepth;

void main() {
  vec2 point = uOrigin + uSize * vec2(aPos.x + ${PROJ_ZX.toFixed(4)} * aPos.z, aPos.y + ${PROJ_ZY.toFixed(4)} * aPos.z);
  gl_Position = vec4(point / uViewport * vec2(2.0, -2.0) + vec2(-1.0, 1.0), -aPos.z * 0.35, 1.0);
  vNorm = aNorm;
  vUv = aUv;
  vDepth = aPos.z;
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vNorm;
in vec2 vUv;
in float vDepth;

uniform int uStyle;
uniform int uDye;
uniform int uCutout;
uniform vec3 uTint;
uniform float uLength;
uniform float uTail;
uniform float uOpacity;
uniform float uRepeats;
uniform float uScale;
uniform float uDetail;
uniform float uTime;
uniform float uAlive;
uniform float uSpeed;
uniform float uThreadDetail;
uniform vec4 uHeads[4];

uniform sampler2D uStampTex;
uniform sampler2D uLiveTex;

out vec4 fragColor;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

float sat(float x) { return clamp(x, 0.0, 1.0); }
vec2 sat2(vec2 x) { return clamp(x, 0.0, 1.0); }

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 d = b - a;
  float denom = max(1e-6, dot(d, d));
  return length(p - a - clamp(dot(p - a, d) / denom, 0.0, 1.0) * d);
}

float curvedSeam(vec2 p, vec2 a, vec2 c, vec2 b) {
  float d = 1.0;
  vec2 last = a;
  for (int i = 1; i <= 8; i++) {
    float t = float(i) / 8.0;
    vec2 next = mix(mix(a, c, t), mix(c, b, t), t);
    d = min(d, segDist(p, last, next));
    last = next;
  }
  return d;
}

float satinLine(float dist, float radius, float aa) {
  return 1.0 - smoothstep(radius - aa, radius + aa, abs(dist));
}

float starShape(vec2 p) {
  vec2 v = sqrt(abs(p));
  return (v.x + v.y) * (v.x + v.y);
}

float hash21(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031, 0.11369, 0.13787));
  q += dot(q, q.yzx + 19.19);
  return fract((q.x + q.y) * q.z);
}

float smoothNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float velvetFbm(vec2 p) {
  float v = 0.0, amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * (smoothNoise(p) - 0.5);
    p = vec2(p.x * 2.07 - p.y * 0.63, p.x * 0.63 + p.y * 2.07);
    amp *= 0.48;
  }
  return v;
}

float cutoutOffset(float u, int cutout, float tail) {
  if (cutout == 1) return tail * (1.0 - abs(2.0 * u - 1.0));
  if (cutout == 2) return tail * abs(2.0 * u - 1.0);
  if (cutout == 3) return tail * cos((u - 0.5) * PI);
  if (cutout == 4) return tail * 0.5 * (1.0 - cos(6.0 * PI * u));
  return 0.0;
}

float embroidery(vec2 p, float aa) {
  vec2 q = vec2(abs(p.x), p.y);
  float hood = curvedSeam(q, vec2(0.0, -0.235), vec2(0.127, -0.114), vec2(0.110, -0.025));
  hood = min(hood, curvedSeam(q, vec2(0.110, -0.025), vec2(0.078, 0.018), vec2(0.0, 0.041)));
  float edge = curvedSeam(q, vec2(0.074, 0.012), vec2(0.160, 0.085), vec2(0.180, 0.194));
  edge = min(edge, curvedSeam(q, vec2(0.180, 0.194), vec2(0.070, 0.114), vec2(0.0, 0.210)));
  float fold = curvedSeam(q, vec2(0.036, 0.052), vec2(0.055, 0.109), vec2(0.094, 0.141));
  float weight = max(satinLine(hood, 0.008, aa), satinLine(edge, 0.009, aa));
  weight = max(weight, 0.83 * satinLine(fold, 0.0045, aa));
  float light = 1.0 - smoothstep(0.061 - aa, 0.061 + aa, starShape(vec2(p.x * 1.1, p.y + 0.072)));
  return max(weight, light);
}

// --- Woven & Open Net (NotchBanner v1.3) ---
vec2 yarnCoverage(vec2 cell, vec2 footprint, float radius) {
  vec2 lo = cell + 0.5 - footprint * 0.5;
  vec2 hi = lo + footprint;
  float w = 2.0 * radius;
  vec2 a = floor(lo) * w + clamp(fract(lo) - (0.5 - radius), 0.0, w);
  vec2 b = floor(hi) * w + clamp(fract(hi) - (0.5 - radius), 0.0, w);
  return sat2((b - a) / footprint);
}

vec4 wovenSurface(vec2 cell, vec3 n, vec3 dyeColor, bool openNet) {
  vec2 fp = max(fwidth(cell), vec2(0.001));
  vec2 d = abs(fract(cell + 0.5) - 0.5);
  float radius = openNet ? 0.088 : 0.056;
  vec2 strand = yarnCoverage(cell, fp, radius);
  float coverage = strand.x + (1.0 - strand.x) * strand.y;
  float light = sat(dot(n, normalize(vec3(-0.62, -0.38, 0.80))));
  float ridge = max(0.0, 1.0 - pow(min(d.x, d.y) / radius, 2.0));
  float detail = 1.0 - smoothstep(0.12, 0.65, max(fp.x, fp.y));
  float along = d.x < d.y ? cell.y : cell.x;
  float twist = sin(along * 31.416) * detail;
  float crown = strand.x * strand.y;
  vec3 yarn = dyeColor * (0.44 + 0.72 * light) * (1.0 + (0.22 * ridge + 0.09 * twist) * detail);
  yarn += vec3(0.24, 0.21, 0.15) * (crown + 0.24 * light * ridge) * detail;
  return vec4(yarn, coverage);
}

// --- Metals (Nov 24 Metal Experiments) ---
float metalReflection(vec3 n, float roughness) {
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), normalize(n));
  float wide = dot(r, normalize(vec3(-0.82, -0.12, 0.55)));
  float strip = dot(r, normalize(vec3(0.68, 0.25, 0.68)));
  return 0.18 + 0.15 * (r.y + 1.0)
       + 0.70 * smoothstep(0.60 - roughness, 0.84 + roughness, wide)
       + 0.60 * exp(-pow((strip - 0.86) / (0.046 + roughness), 2.0));
}

vec2 hammerSlope(vec2 cell) {
  vec2 slope = vec2(0.0);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 id = floor(cell) + vec2(float(x), float(y));
      vec2 centre = id + 0.20 + 0.60 * vec2(hash21(id), hash21(id + 7.1));
      vec2 delta = cell - centre;
      float bowl = sat(1.0 - dot(delta, delta) / 0.46);
      slope += delta * bowl * (1.6 + 0.8 * hash21(id + 16.0));
    }
  }
  return slope;
}

vec3 sheetFinish(vec2 uv, vec3 n, vec3 dyeTint, bool copper) {
  vec3 alloy = copper ? vec3(0.92, 0.48, 0.29) : vec3(0.76, 0.83, 0.89);
  float grain = 0.0;
  if (copper) {
    vec2 cell = uv * 24.0;
    float resolved = 1.0 - smoothstep(0.26, 0.85, max(fwidth(cell.x), fwidth(cell.y)));
    n.xy += hammerSlope(cell) * (0.62 * resolved);
  } else {
    vec2 brush = uv * vec2(14.0, 108.0);
    grain = (smoothNoise(brush) - 0.5) * (1.0 - smoothstep(0.4, 1.4, fwidth(brush.y)));
    n.y += 0.22 * grain;
  }
  return alloy * mix(vec3(1.0), dyeTint, 0.18) * (metalReflection(n, copper ? 0.07 : 0.14) + 0.16 * grain);
}

vec3 threadFinish(vec2 cell, vec3 n, vec3 ground, bool silver) {
  vec2 id = floor(cell);
  float draft = silver ? 5.5 - abs(fract(id.x / 12.0) * 12.0 - 5.5) : id.x;
  float warpOnTop = step(1.0, fract((id.y - draft) * 0.25) * 4.0);
  vec2 offset = fract(cell) * 2.0 - 1.0;
  float warp = sqrt(sat(1.0 - offset.x * offset.x));
  float weft = sqrt(sat(1.0 - offset.y * offset.y));
  float ridge = mix(weft, warp, warpOnTop);
  vec2 yarnNormal = mix(vec2(0.0, offset.y), vec2(offset.x, 0.0), warpOnTop);
  vec3 alloy = silver ? vec3(0.86, 0.91, 1.0) : vec3(1.0, 0.75, 0.33);
  float metal = mix(0.20, 1.0, warpOnTop) * smoothstep(0.12, 0.80, ridge);
  vec3 woven = mix(ground, alloy * metalReflection(n + vec3(yarnNormal * 0.64, 0.0), 0.07), metal);
  float fp = max(fwidth(cell.x), fwidth(cell.y));
  vec3 distant = mix(ground, alloy * metalReflection(n, 0.20), 0.64);
  return mix(woven, distant, smoothstep(0.24, 0.85, fp));
}

vec4 chainmailSurface(vec2 physUV, vec3 n, vec3 dyeTint) {
  vec2 p = physUV * 19.0;
  float fp = max(fwidth(p.x), fwidth(p.y));
  float aa = clamp(0.48 * fp, 0.002, 0.11);
  float rowH = 0.56;
  vec2 radii = vec2(0.535, 0.326);
  float wire = 0.068;
  float rowBase = floor(p.y / rowH);
  float coverage = 0.0;
  float frontZ = -10.0, backZ = -10.0, frontMask = 0.0;
  vec3 frontNormal = vec3(0.0, 0.0, 1.0), backNormal = frontNormal;

  for (int j = 0; j < 2; j++) {
    float row = rowBase + float(j);
    float alt = 2.0 * fract(row * 0.5);
    float tilt = (2.0 * alt - 1.0) * 0.43;
    float cx = p.x - alt * 0.5;
    float colBase = floor(cx);
    float cs = cos(tilt), sn = sin(tilt);
    for (int i = 0; i < 2; i++) {
      vec2 d = vec2(cx - colBase - float(i), p.y - row * rowH);
      vec2 local = vec2(cs * d.x + sn * d.y, -sn * d.x + cs * d.y);
      vec2 oval = local / radii;
      vec2 grad = oval / radii;
      float sdist = (dot(oval, oval) - 1.0) / max(0.01, 2.0 * length(grad));
      float mask = 1.0 - smoothstep(wire - aa, wire + aa, abs(sdist));
      if (mask <= 0.0) continue;
      coverage += mask * (1.0 - coverage);
      float radial = clamp(sdist / wire, -1.0, 1.0);
      float crown = sqrt(sat(1.0 - radial * radial));
      float z = 0.32 * local.y / radii.y + crown * wire;
      vec2 g = normalize(grad);
      vec2 outward = vec2(cs * g.x - sn * g.y, sn * g.x + cs * g.y);
      vec3 tube = vec3(outward * radial, crown);
      if (z > frontZ) {
        backZ = frontZ; backNormal = frontNormal;
        frontZ = z; frontMask = mask; frontNormal = tube;
      } else if (z > backZ) {
        backZ = z; backNormal = tube;
      }
    }
  }
  vec3 tube = mix(backNormal, frontNormal, coverage > 0.0001 ? sat(frontMask / coverage) : 1.0);
  vec3 steel = vec3(0.73, 0.79, 0.85) * mix(vec3(1.0), dyeTint, 0.16);
  vec3 normal = normalize(vec3(n.xy * 0.64 + tube.xy, max(0.08, n.z) * tube.z + 0.14));
  vec3 refl = reflect(vec3(0.0, 0.0, -1.0), normal);
  float broad = smoothstep(0.10, 0.68, dot(refl, normalize(vec3(-0.58, -0.66, 0.48))));
  float strip = smoothstep(0.73, 0.97, dot(refl, normalize(vec3(0.62, -0.14, 0.77))));
  vec3 steelLight = steel * (0.18 + 0.48 * broad + 0.18 * normal.z) + vec3(0.66, 0.77, 0.88) * strip;
  float unresolved = smoothstep(0.20, 0.72, fp);
  return vec4(mix(steelLight, steel * (0.45 + 0.18 * n.z), unresolved), mix(coverage, 0.49, unresolved));
}

float brassLip(float x) {
  float side = min(abs(x) * 2.0, 1.0);
  return 1.02 + 0.77 * (1.0 - pow(side, 1.46));
}

vec3 brassPlate(vec2 p, vec2 id, vec3 clothN, vec3 tint, float aa) {
  float wear = hash21(id);
  float edge = min((0.5 - abs(p.x)) * 1.52, brassLip(p.x) - p.y);
  float spine = exp(-abs(p.x) * 14.0);
  vec3 N = normalize(vec3(0.28 * tanh(p.x * 24.0) + 0.54 * p.x + 0.17 * (wear - 0.5),
                          0.15 + 0.24 * (p.y - 0.65), 1.0) + vec3(clothN.xy * 0.40, 0.0));
  float incidence = dot(N, normalize(vec3(-0.52, -0.46, 0.78)));
  vec3 refl = reflect(vec3(0.0, 0.0, -1.0), N);
  float softbox = smoothstep(-0.15, 0.72, dot(refl, normalize(vec3(-0.77, -0.36, 0.35))));
  float strip = exp(-pow((refl.x + 0.42 * refl.y + 0.48) / 0.16, 2.0));
  float recess = sat(0.22 + 0.53 * (1.0 - softbox) + 0.16 * sin(1.8 * id.y + 0.5 * id.x) + 0.18 * (wear - 0.5));
  vec3 bronze = mix(vec3(0.69, 0.48, 0.22), vec3(0.24, 0.33, 0.29), recess);
  vec3 face = bronze * (0.49 + 0.32 * sat(incidence) + 0.38 * softbox)
            + vec3(0.52, 0.38, 0.20) * strip * (0.65 + 0.35 * wear);
  float struck = 1.0 - smoothstep(0.009, 0.016 + aa, abs(edge - 0.094));
  float rim = 1.0 - smoothstep(0.013, 0.045 + aa, edge);
  float insideRim = 1.0 - smoothstep(0.007, 0.019 + aa, abs(edge - 0.053));
  vec3 lip = mix(vec3(0.40, 0.27, 0.14), vec3(0.97, 0.81, 0.49), sat(0.49 - p.x + 0.22 * strip));
  face = mix(face, lip, 0.84 * rim);
  face *= 1.0 - 0.31 * struck - 0.18 * insideRim;
  face += vec3(0.12, 0.09, 0.043) * spine * smoothstep(0.35, 0.9, p.y);
  return face * mix(vec3(1.0), tint, 0.19);
}

vec4 scaleSurface(vec2 physUV, vec3 n, vec3 dyeTint) {
  vec2 grid = physUV * vec2(12.0, 17.0);
  float aa = clamp(max(fwidth(grid.x), fwidth(grid.y)) * 0.65, 0.002, 0.25);
  float row = floor(grid.y);
  vec3 face = vec3(0.0);
  for (int layer = 0; layer < 2; layer++) {
    float r = row - float(layer);
    float col = grid.x - fract(r * 0.5);
    vec2 p = vec2(fract(col) - 0.5, grid.y - r);
    vec3 plate = brassPlate(p, vec2(floor(col), r), n, dyeTint, aa);
    if (layer == 0) face = plate;
    else {
      float lip = brassLip(p.x) - p.y;
      float shadow = 1.0 - smoothstep(0.0, 0.20, -lip);
      face *= 1.0 - 0.56 * shadow;
      face = mix(face, plate, smoothstep(-aa, aa, lip));
    }
  }
  return vec4(face, 1.0);
}

vec4 goldworkSurface(vec2 uv, float drop, vec3 n, vec3 dyeTint) {
  float radius = min(0.41, drop * 0.36);
  vec2 p = vec2(uv.x - 0.5, uv.y - drop * 0.48);
  float r = length(p);
  float angle = atan(p.y, p.x);
  float sector = TAU / 18.0;
  float a = fract(angle / sector + 0.5) * sector - sector * 0.5;
  vec2 q = r * vec2(cos(a), abs(sin(a))) / radius;
  float ray = segDist(q, vec2(0.32, 0.05), vec2(0.86, 0.0)) * radius;
  float echo = segDist(q, vec2(0.36, 0.10), vec2(0.68, 0.055)) * radius;
  float ring = min(abs(r - radius * 0.93), abs(r - radius));
  float heart = min(abs(r - radius * 0.29), abs(r - radius * 0.22));
  vec2 centre = p / radius;
  float seed = abs(length(centre * vec2(1.0, 1.35)) - 0.105) * radius;
  float edge = min(uv.x, 1.0 - uv.x);
  float rail = min(abs(edge - 0.024), abs(edge - 0.039));
  float d = min(rail, min(min(ray, echo), min(seed, min(ring, heart))));
  float wire = clamp(radius * 0.013, 0.0022, 0.006);
  float aa = max(0.0004, max(fwidth(p.x), fwidth(p.y)) * 0.65);
  float mask = 1.0 - smoothstep(wire - aa, wire + aa, d);
  vec3 base = vec3(0.032, 0.048, 0.080) * (0.75 + 0.38 * n.z) * mix(vec3(1.0), dyeTint, 0.42);
  bool circular = (d == ring || d == heart || d == seed);
  float along = d == rail ? p.y : (circular ? angle * max(r, 0.004) : r);
  float phase = along * 145.0;
  float visible = 1.0 - smoothstep(0.23, 0.65, fwidth(phase));
  float wrap = 0.5 + 0.5 * cos(phase * TAU);
  float ties = 1.0 - smoothstep(0.04, 0.14, abs(fract(along * 24.0 + 0.5) - 0.5));
  float direction = d == rail ? 1.57 : (circular ? angle + 1.57 : angle - a);
  float catchLight = 0.5 + 0.5 * cos(2.0 * direction + 0.9 + 0.9 * n.x - 0.4 * n.y);
  float crown = sqrt(sat(1.0 - pow(d / wire, 2.0)));
  float glint = sat(0.14 + 0.49 * catchLight + 0.36 * crown + 0.14 * (wrap - 0.5) * visible - 0.24 * ties);
  vec3 gold = mix(vec3(0.45, 0.22, 0.055), vec3(1.0, 0.86, 0.52), glint);
  return vec4(mix(base, gold, mask), 1.0);
}

// --- Architectural & Stained Glass (Nov 24 Glass Studies) ---
vec4 roseGlass(vec2 uv, float aspect, vec3 n, vec3 tint) {
  vec3 sapphire = vec3(0.075, 0.23, 0.68);
  vec3 peacock  = vec3(0.035, 0.58, 0.68);
  vec3 ruby     = vec3(0.88, 0.085, 0.22);
  vec3 amber    = vec3(1.0, 0.67, 0.20);
  float columns = max(1.0, floor(1.0 / max(aspect, 0.04) + 0.48));
  float rows = max(1.0, floor(aspect * columns / 1.54 + 0.42));
  float bayH = aspect * columns / rows;
  vec2 pos = uv * columns;
  vec2 bay = vec2(fract(pos.x) - 0.5, fract(pos.y / bayH) * bayH);
  float pixel = max(0.0005, max(fwidth(pos.x), fwidth(pos.y)));
  vec2 p = bay - vec2(0.0, min(0.49, bayH * 0.49));
  float r = length(p);
  float flowerAngle = atan(p.y, p.x + 1e-8) + 0.5 * PI;
  float sector = flowerAngle * (6.0 / PI);
  float petalAngle = (fract(sector + 0.5) - 0.5) * (PI / 6.0);
  vec2 radial = vec2(cos(petalAngle), sin(petalAngle)) * r;
  float petal = length(vec2(radial.x - 0.235, abs(radial.y) + 0.115)) - 0.177;
  float ring = abs(r - 0.426);
  float seam = min(ring, abs(r - 0.40)) - 0.0040;
  vec3 pane;
  if (r < 0.40) {
    float seed = cos(floor(sector + 0.5) * PI);
    pane = mix(sapphire, peacock, 0.17 + 0.16 * seed);
    seam = min(seam, abs(petal) - 0.0055);
    if (petal < 0.0) {
      pane = mix(ruby, vec3(0.78, 0.14, 0.48), 0.24 - 0.22 * seed);
      float bud = length(vec2(radial.x - 0.310, abs(radial.y) + 0.046)) - 0.064;
      seam = min(seam, abs(bud) - 0.0028);
      if (bud < 0.0) pane = mix(amber, vec3(1.0, 0.88, 0.58), 0.36);
    } else {
      float rib = abs(sin(6.0 * petalAngle + 0.5 * PI)) * r / 6.0;
      seam = min(seam, rib - 0.0027);
    }
    if (r < 0.094) {
      float foil = 0.066 + 0.012 * cos(flowerAngle * 6.0);
      pane = r < foil ? amber : peacock;
      if (r < 0.034) pane = ruby;
      seam = min(abs(r - 0.094) - 0.0045, min(abs(r - foil), abs(r - 0.034)) - 0.0031);
    }
  } else if (r < 0.426) {
    float diamonds = sin(24.0 * flowerAngle);
    pane = mix(amber, vec3(0.96, 0.81, 0.54), step(0.0, diamonds) * 0.80);
    seam = min(seam, abs(diamonds) * r / 24.0 - 0.0019);
  } else {
    vec2 light = vec2(fract((bay.x + 0.5) * 3.0) - 0.5, bay.y - 0.97);
    float x = abs(light.x / 3.0);
    float arch = length(vec2(x + 0.139, min(light.y, 0.0))) - 0.278;
    float quarry = min(abs(fract((bay.y + bay.x) * 5.0) - 0.5),
                       abs(fract((bay.y - bay.x) * 5.0) - 0.5)) * 0.14;
    pane = mix(sapphire * 0.53, vec3(0.39, 0.19, 0.53), 0.28 + 0.26 * sin(18.0 * bay.x));
    if (arch < 0.0) {
      pane = mix(peacock, sapphire, smoothstep(0.02, 0.125, x));
      if (x < 0.033) pane = amber;
      seam = min(seam, abs(x - 0.033) - 0.003);
    } else if (arch < 0.012) {
      pane = amber;
    }
    seam = min(seam, min(abs(arch), abs(arch - 0.012)) - 0.0038);
    seam = min(seam, quarry - 0.0026);
  }
  float frame = 0.5 - abs(bay.x);
  if (frame < 0.030) pane = frame < 0.013 ? ruby : amber;
  seam = min(seam, min(abs(frame - 0.030), abs(frame - 0.013)) - 0.004);
  float mottle = smoothNoise(pos * 25.0);
  float striae = sin(64.0 * pos.y + 14.0 * pos.x + 13.0 * mottle);
  float transmitted = 0.84 + 0.22 * sat(n.z) + 0.19 * (mottle - 0.5) + 0.044 * striae;
  float glint = pow(sat(dot(n, normalize(vec3(-0.55, -0.24, 0.80))) + 0.045 * striae), 15.0);
  pane *= transmitted * mix(vec3(1.0), tint, 0.14);
  pane += vec3(0.16, 0.14, 0.11) * glint;
  float glass = smoothstep(-pixel * 0.55, pixel * 0.55, seam);
  float ridge = sat(1.0 + seam / 0.0045);
  vec3 solder = vec3(0.030, 0.031, 0.049) + vec3(0.17, 0.15, 0.14) * ridge * (0.36 + 0.64 * glint);
  return vec4(mix(solder, pane, glass), mix(0.99, 0.84 + 0.09 * mottle, glass));
}

vec4 slabGlass(vec2 uv, float aspect, vec3 n, vec3 tint) {
  float sc = max(6.3, 1.8 / max(0.075, aspect));
  vec2 p = uv * sc;
  p = vec2(p.x + 0.23 * p.y, p.y * 0.89 - 0.17 * p.x) + vec2(0.31, 0.72);
  float nearest = 100.0, second = 100.0;
  vec2 centre = vec2(0.0), neighbour = vec2(0.0);
  for (int row = -1; row <= 1; row++) {
    for (int col = -1; col <= 1; col++) {
      vec2 id = floor(p) + vec2(float(col), float(row));
      vec2 seed = id + 0.12 + 0.76 * vec2(hash21(id + 2.17), hash21(id + 43.6));
      vec2 off = p - seed;
      float d = dot(off, off);
      if (d < nearest) {
        second = nearest; neighbour = centre;
        nearest = d; centre = seed;
      } else if (d < second) {
        second = d; neighbour = seed;
      }
    }
  }
  vec2 axis = normalize(neighbour - centre + vec2(1e-6));
  float d = (second - nearest) / max(1e-5, 2.0 * distance(neighbour, centre));
  vec2 local = p - centre;
  float along = dot(local, vec2(-axis.y, axis.x));
  float stone = hash21(floor(centre) + 31.17);
  float grit = smoothNoise(p * 38.0);
  float joint = 0.036 + 0.027 * smoothNoise(p * 3.1) + 0.010 * (grit - 0.5);
  float aa = clamp(0.48 * max(fwidth(p.x), fwidth(p.y)), 0.0005, 0.06);
  float glass = smoothstep(joint - aa, joint + aa, d);
  float stripe = abs(fract((centre.x * 0.69 - centre.y * 0.82) / 5.8 + 0.18) - 0.5);
  float hot = smoothstep(0.26, 0.37, stripe + 0.11 * (stone - 0.5));
  vec3 coolCore = mix(vec3(0.015, 0.16, 0.24), vec3(0.025, 0.71, 0.60), stone);
  vec3 hotCore = mix(vec3(0.69, 0.095, 0.024), vec3(1.0, 0.73, 0.15), stone);
  vec3 pigment = mix(coolCore, hotCore, hot) * mix(vec3(1.0), tint, 0.18);
  vec3 transmitted = mix(vec3(0.22, 0.97, 0.83), vec3(1.0, 0.84, 0.36), hot);
  float breadth = smoothNoise(local * 2.8 + centre);
  float flow = sin(local.y * 20.0 + local.x * 7.0 + 7.0 * breadth);
  float backlight = sat(0.45 + 0.42 * n.z - 0.34 * n.x + 0.22 * n.y);
  vec3 body = pigment * (0.59 + 0.44 * backlight + 0.21 * breadth + 0.047 * flow);
  float chipU = along * 3.15 + stone * 9.0;
  float chip = hash21(vec2(floor(chipU), stone * 83.0));
  float u = fract(chipU);
  float arc = 2.0 * u - 1.0;
  float shell = sqrt(sat(1.0 - arc * arc));
  float bevel = 0.030 + (0.018 + 0.155 * chip * chip) * shell;
  float depth = d - joint;
  float facet = 1.0 - smoothstep(bevel - aa, bevel + aa, depth);
  vec2 slope = axis + (u - 0.5) * 1.8 * vec2(-axis.y, axis.x);
  float glint = sat(0.39 + dot(slope, normalize(vec2(-0.76, -0.65))) * 0.48 + dot(n.xy, slope) * 0.48);
  float rim = exp(-10.0 * abs(depth - bevel * 0.38) / max(0.05, bevel));
  vec3 chipped = body * (0.71 + 0.41 * glint) + transmitted * (0.025 + 0.38 * glint * glint + 0.24 * rim * glint);
  vec3 cement = vec3(0.055, 0.062, 0.065) * (0.67 + 0.58 * grit + 0.34 * smoothNoise(p * 8.2));
  return vec4(mix(cement, mix(body, chipped, facet), glass), mix(0.99, 0.82 + 0.11 * stone, glass));
}

vec4 dichroicGlass(vec2 uv, float aspect, vec3 n, vec3 tint) {
  float tiers = max(1.0, floor(aspect / 1.05 + 0.5));
  float tierH = max(0.015, aspect / tiers);
  float count = clamp(floor(9.0 / tierH + 0.5), 9.0, 42.0);
  vec2 p = vec2(uv.x * count, uv.y / tierH);
  float tier = floor(p.y);
  float y = fract(p.y);
  float aaX = max(0.002, fwidth(p.x) * 0.55);
  float aaY = max(0.0004, fwidth(p.y) * 0.55);
  vec4 result = vec4(0.0);
  for (int rack = 0; rack < 2; rack++) {
    float front = float(rack);
    float x = p.x + front * 0.54;
    float slot = floor(x);
    float localX = fract(x) - 0.5;
    float phase = slot * 0.72 + tier * 1.63 + front * 2.2;
    float wave = sin(phase);
    float hinge = 0.052 + 0.11 * (0.5 + 0.5 * cos(phase * 0.83)) + 0.10 * front;
    float span = 0.53 + 0.17 * wave + front * 0.14;
    float t = (y - hinge) / span;
    float cord = (1.0 - smoothstep(0.005 - aaX, 0.005 + aaX, abs(localX))) *
                 (1.0 - smoothstep(hinge, hinge + aaY, y));
    float metalA = cord * 0.75;
    result = vec4(vec3(0.70, 0.76, 0.80) * metalA, metalA) + result * (1.0 - metalA);
    float twist = 0.94 * sin(phase + t * 2.6) + 0.28 * wave;
    float w = (0.285 + 0.085 * front) * (0.38 + 0.62 * abs(cos(twist)));
    float shift = (0.20 * wave - 0.04) * t;
    float across = (localX - shift) / w;
    float endCut = t + 0.072 * across;
    float sides = 1.0 - smoothstep(w - aaX, w + aaX, abs(localX - shift));
    float cap = (0.055 * abs(across) + 0.016 * across) * span;
    float ends = smoothstep(hinge + cap - aaY, hinge + cap + aaY, y) *
                 (1.0 - smoothstep(1.0 - aaY / span, 1.0 + aaY / span, endCut));
    float coverage = sides * ends;
    float bevel = smoothstep(0.77, 0.97, abs(across));
    float rim = smoothstep(0.93 - aaX / w, 0.985, abs(across));
    float lip = smoothstep(0.972, 0.997, endCut);
    float faceted = mix(-0.14, 0.19, smoothstep(-0.30, -0.28, across + 0.18 * t));
    float incidence = twist * 0.39 + n.x * 0.90 + n.y * 0.26 + faceted;
    float optPhase = 0.52 + 0.082 * sin(phase * 0.8) + 0.16 * t + 0.37 * incidence + 0.19 * front;
    vec3 film = 0.5 + 0.5 * cos(TAU * (optPhase + vec3(0.0, 0.667, 0.333)));
    film = vec3(0.025, 0.038, 0.065) + film * (0.45 + 0.62 * film);
    float streak = 1.0 - smoothstep(0.018, 0.17, abs(across - 0.28 * t - 0.20 - 0.58 * n.x));
    vec3 edge = mix(vec3(0.70, 0.94, 1.0), vec3(1.0, 0.80, 0.60), 0.5 + 0.5 * wave);
    vec3 glass = film * (0.74 + 0.22 * front + 0.30 * bevel) + (0.26 * streak + 0.53 * rim + 0.62 * lip) * edge;
    glass *= mix(vec3(1.0), tint, 0.15);
    float a = coverage * (0.62 + 0.12 * front + 0.12 * bevel + 0.12 * streak);
    result = vec4(glass * a, a) + result * (1.0 - a);
    vec2 eye = vec2(localX, (y - hinge - 0.022 * span) * tierH * count);
    float ring = 1.0 - smoothstep(0.007 - aaX, 0.007 + aaX, abs(length(eye) - 0.036));
    float ringA = ring * 0.83;
    result = vec4(vec3(0.81, 0.86, 0.88) * ringA, ringA) + result * (1.0 - ringA);
  }
  return vec4(result.rgb / max(0.0001, result.a), result.a);
}

// --- Alive 8K Mathematical Notebook (16 live morphing mini-diagrams) ---
float liveNotebookInk(vec2 gridUV, float t, float morph, float aa, float w) {
  float rowIdx = floor(gridUV.y);
  vec2 staggered = vec2(gridUV.x + 0.5 * mod(abs(rowIdx), 2.0), gridUV.y);
  vec2 cellId = floor(staggered);
  vec2 p = (fract(staggered) - 0.5) * 2.0;
  int ix = int(mod(cellId.x, 4.0));
  int iy = int(mod(cellId.y, 4.0));
  int kind = iy * 4 + ix;
  float seed = hash21(cellId);
  float phase = t + seed * TAU;
  float tilt = (seed - 0.5) * 0.22 + sin(phase * 0.45) * 0.09 * morph;
  float cs = cos(tilt), sn = sin(tilt);
  vec2 q = vec2(cs * p.x - sn * p.y, sn * p.x + cs * p.y) / (0.94 + 0.03 * morph * sin(phase * 0.7));
  float d = 10.0;

  if (kind == 0) {
    float r = 0.56;
    d = min(d, abs(length(q) - r));
    d = min(d, segDist(q, vec2(-0.74, 0.0), vec2(0.74, 0.0)) + w * 0.22);
    d = min(d, segDist(q, vec2(0.0, -0.74), vec2(0.0, 0.74)) + w * 0.22);
    float ang = 0.75 + phase * 0.65 * morph;
    vec2 tip = vec2(cos(ang), sin(ang)) * r;
    d = min(d, segDist(q, vec2(0.0), tip));
    d = min(d, segDist(q, tip, vec2(tip.x, 0.0)) + w * 0.16);
    d = min(d, length(q - tip) - w * 1.4);
  } else if (kind == 1) {
    d = min(d, segDist(q, vec2(-0.78, 0.0), vec2(0.78, 0.0)) + w * 0.25);
    float px0 = -0.74, py0 = -0.36 * sin(px0 * 4.2 - phase * 1.4 * morph);
    for (int i = 1; i <= 12; i++) {
      float x = -0.74 + 1.48 * float(i) / 12.0;
      float y = -0.36 * sin(x * 4.2 - phase * 1.4 * morph);
      d = min(d, segDist(q, vec2(px0, py0), vec2(x, y)));
      px0 = x; py0 = y;
    }
  } else if (kind == 2) {
    float ay = 0.55 + phase * 0.55 * morph;
    float ax = 0.42 + 0.25 * sin(phase * 0.4 * morph);
    float cy = cos(ay), sy = sin(ay), cx = cos(ax), sx = sin(ax);
    vec2 v[8];
    for (int i = 0; i < 8; i++) {
      vec3 c3 = vec3((i & 1) != 0 ? 0.44 : -0.44, (i & 2) != 0 ? 0.44 : -0.44, (i & 4) != 0 ? 0.44 : -0.44);
      vec3 r1 = vec3(c3.x * cy - c3.z * sy, c3.y, c3.x * sy + c3.z * cy);
      vec3 r2 = vec3(r1.x, r1.y * cx - r1.z * sx, r1.y * sx + r1.z * cx);
      v[i] = r2.xy * (1.12 / (1.5 - r2.z * 0.35));
    }
    d = min(d, segDist(q, v[0], v[1])); d = min(d, segDist(q, v[1], v[3]));
    d = min(d, segDist(q, v[3], v[2])); d = min(d, segDist(q, v[2], v[0]));
    d = min(d, segDist(q, v[4], v[5])); d = min(d, segDist(q, v[5], v[7]));
    d = min(d, segDist(q, v[7], v[6])); d = min(d, segDist(q, v[6], v[4]));
    d = min(d, segDist(q, v[0], v[4])); d = min(d, segDist(q, v[1], v[5]));
    d = min(d, segDist(q, v[2], v[6])); d = min(d, segDist(q, v[3], v[7]));
  } else if (kind == 3) {
    float petals = 3.0 + floor(1.5 * (0.5 + 0.5 * sin(phase * 0.35 * morph)) + 0.5);
    float ang = atan(q.y, q.x) + phase * 0.3 * morph;
    d = min(d, abs(length(q) - 0.66 * abs(cos(petals * ang))) * 0.48);
  } else if (kind == 4) {
    float spin = phase * 0.5 * morph;
    for (int i = 0; i < 6; i++) {
      float u = float(i) * 1.0472 + spin;
      vec2 rel = q - vec2(cos(u) * 0.42, sin(u) * 0.22);
      float rx = max(0.06, abs(sin(u)) * 0.18 + 0.08);
      d = min(d, abs(length(vec2(rel.x / rx, rel.y / 0.19)) - 1.0) * min(rx, 0.19));
    }
    d = min(d, abs(length(vec2(q.x / 0.62, q.y / 0.34)) - 1.0) * 0.38);
  } else if (kind == 5) {
    float delta = 0.6 + phase * 0.7 * morph;
    vec2 prev = vec2(0.64 * sin(delta), 0.0);
    for (int i = 1; i <= 20; i++) {
      float u = float(i) * (TAU / 20.0);
      vec2 cur = vec2(0.64 * sin(3.0 * u + delta), 0.58 * sin(2.0 * u));
      d = min(d, segDist(q, prev, cur));
      prev = cur;
    }
  } else if (kind == 6) {
    d = min(d, segDist(q, vec2(-0.74, 0.36), vec2(0.74, 0.36)) + w * 0.25);
    float sigma = 0.28 + 0.11 * sin(phase * 0.8 * morph);
    float px0 = -0.70, py0 = 0.36 - 0.80 * exp(-0.5 * (px0 / sigma) * (px0 / sigma));
    for (int i = 1; i <= 12; i++) {
      float x = -0.70 + 1.40 * float(i) / 12.0;
      float y = 0.36 - 0.80 * exp(-0.5 * (x / sigma) * (x / sigma));
      d = min(d, segDist(q, vec2(px0, py0), vec2(x, y)));
      px0 = x; py0 = y;
    }
  } else if (kind == 7) {
    float rot = phase * 0.65 * morph;
    vec2 prev = vec2(0.05 * cos(rot), 0.05 * sin(rot));
    for (int i = 1; i <= 20; i++) {
      float u = float(i) * 0.48;
      float r = 0.045 * exp(0.24 * u);
      vec2 cur = vec2(r * cos(u + rot), r * sin(u + rot));
      if (r < 0.76) d = min(d, segDist(q, prev, cur));
      prev = cur;
    }
  } else if (kind == 8) {
    for (int k = 1; k <= 3; k++) {
      float rx = 0.22 * float(k) + 0.04 * sin(phase * morph);
      float ry = 0.13 * float(k);
      d = min(d, abs(length(vec2(q.x / rx, q.y / ry)) - 1.0) * ry);
    }
    vec2 bead = vec2(0.44 * cos(phase * 1.1 * morph), 0.26 * sin(phase * 1.1 * morph));
    d = min(d, length(q - bead) - w * 1.6);
  } else if (kind == 9) {
    float sag = 0.55 + 0.20 * sin(phase * 0.85 * morph);
    float px0 = -0.64, py0 = -0.35 + sag * (cosh(px0 * 1.6) - 1.0);
    for (int i = 1; i <= 10; i++) {
      float x = -0.64 + 1.28 * float(i) / 10.0;
      float y = -0.35 + sag * (cosh(x * 1.6) - 1.0);
      d = min(d, segDist(q, vec2(px0, py0), vec2(x, y)));
      px0 = x; py0 = y;
    }
  } else if (kind == 10) {
    float r = 0.56;
    d = min(d, abs(length(q) - r) + w * 0.2);
    float rot = phase * 0.4 * morph;
    vec2 pts[5];
    for (int i = 0; i < 5; i++) {
      float a = rot + float(i) * (TAU / 5.0) - 1.5708;
      pts[i] = vec2(cos(a), sin(a)) * r;
    }
    d = min(d, segDist(q, pts[0], pts[2])); d = min(d, segDist(q, pts[2], pts[4]));
    d = min(d, segDist(q, pts[4], pts[1])); d = min(d, segDist(q, pts[1], pts[3]));
    d = min(d, segDist(q, pts[3], pts[0]));
  } else if (kind == 11) {
    float rot = phase * 0.45 * morph;
    float cr = cos(rot), sr = sin(rot);
    vec2 prev = vec2(0.0);
    for (int i = 0; i <= 20; i++) {
      float u = float(i) * (TAU / 20.0);
      vec2 raw = vec2(0.21 * (sin(u) + 2.0 * sin(2.0 * u)), 0.18 * (cos(u) - 2.0 * cos(2.0 * u)));
      vec2 cur = vec2(cr * raw.x - sr * raw.y, sr * raw.x + cr * raw.y);
      if (i > 0) d = min(d, segDist(q, prev, cur));
      prev = cur;
    }
  } else if (kind == 12) {
    float flex = 0.22 + 0.10 * sin(phase * 0.75 * morph);
    for (int k = -2; k <= 2; k++) {
      float fk = float(k) * 0.36;
      vec2 pA = vec2((fk + 0.74) * 0.42, (fk - 0.74) * 0.18 + (fk * fk - 0.55) * flex);
      vec2 pM = vec2(fk * 0.42, fk * 0.18 + fk * fk * flex);
      vec2 pB = vec2((fk - 0.74) * 0.42, (fk + 0.74) * 0.18 + (fk * fk - 0.55) * flex);
      d = min(d, segDist(q, pA, pM));
      d = min(d, segDist(q, pM, pB));
    }
  } else if (kind == 13) {
    float a = atan(q.y, q.x) + 1.5707963;
    float sector = 2.0943951;
    a = abs(fract(a / sector + 0.5) - 0.5) * sector;
    vec2 kp = vec2(sin(a), cos(a)) * length(q);
    kp.y -= 0.36; kp /= 0.62;
    vec2 nF = vec2(0.8660254, -0.5);
    float sc = 1.0;
    for (int i = 0; i < 3; i++) {
      kp.x = abs(kp.x);
      kp -= 2.0 * min(0.0, dot(kp - vec2(0.3333333, 0.0), nF)) * nF;
      kp.x -= 0.6666667; kp *= 3.0; sc *= 3.0;
    }
    d = min(d, segDist(kp, vec2(-1.0, 0.0), vec2(1.0, 0.0)) / sc * 0.62);
  } else if (kind == 14) {
    d = min(d, segDist(q, vec2(-0.72, 0.40), vec2(0.72, 0.40)) + w * 0.2);
    for (int b = 0; b < 5; b++) {
      float x0 = -0.60 + float(b) * 0.24;
      float yTop = 0.40 - (0.34 + 0.34 * (0.5 + 0.5 * sin((x0 + 0.12) * 2.4 + phase * 0.6 * morph)));
      d = min(d, segDist(q, vec2(x0, 0.40), vec2(x0, yTop)) + w * 0.15);
      d = min(d, segDist(q, vec2(x0, yTop), vec2(x0 + 0.24, yTop)) + w * 0.15);
      d = min(d, segDist(q, vec2(x0 + 0.24, yTop), vec2(x0 + 0.24, 0.40)) + w * 0.15);
    }
  } else {
    d = min(d, segDist(q, vec2(-0.74, 0.0), vec2(0.74, 0.0)) + w * 0.25);
    vec2 prev = vec2(-0.68, 0.28 * sin(-5.4 - phase * 1.4 * morph));
    for (int i = 1; i <= 16; i++) {
      float u = float(i) / 16.0;
      float th = u * 13.0 - phase * 1.5 * morph;
      vec2 cur = vec2(-0.68 + 1.36 * u + 0.07 * cos(th), 0.28 * sin(th));
      d = min(d, segDist(q, prev, cur));
      prev = cur;
    }
  }
  return 1.0 - smoothstep(w - aa, w + aa, d);
}

// --- Live 8K GPU Fractals (Julia, Mandelbrot, Koch Snowflake) ---
vec3 liveFractalEval(vec2 pUV, float aspect, int fType, float scale, float t, bool alive) {
  vec2 p = (pUV - 0.5) * vec2(aspect, 1.0) * 1.56 / clamp(scale, 0.4, 2.6);
  float px = max(0.0004, max(fwidth(p.x), fwidth(p.y)));
  float animT = alive ? t : 0.0;

  if (fType == 0) {
    // Orbit just inside the Mandelbrot cardioid boundary so the Julia set stays connected, lacy & filigree
    float th = 1.95 + animT * 0.22;
    vec2 c = 0.486 * vec2(cos(th), sin(th)) - 0.243 * vec2(cos(2.0 * th), sin(2.0 * th));
    c += 0.018 * vec2(sin(animT * 0.37), cos(animT * 0.31));
    vec2 z = p * 1.06, dz = vec2(1.0, 0.0);
    float iter = 0.0, minOrb = 1e6;
    for (int i = 0; i < 96; i++) {
      if (dot(z, z) > 256.0) break;
      dz = 2.0 * vec2(z.x * dz.x - z.y * dz.y, z.x * dz.y + z.y * dz.x);
      z = vec2(z.x * z.x - z.y * z.y + c.x, 2.0 * z.x * z.y + c.y);
      minOrb = min(minOrb, abs(length(z) - 0.55));
      iter += 1.0;
    }
    float r = length(z), dr = max(1e-6, length(dz));
    bool esc = iter < 95.5;
    float de = esc ? (0.5 * log(max(1.0001, r)) * r / dr) : 0.0;
    float pxJ = px * 1.06;
    float edge = esc ? (1.0 - smoothstep(pxJ * 0.38, pxJ * 1.65, de)) : 0.0;
    float cont = esc ? pow(sat(0.5 + 0.5 * cos(iter * 0.62)), 12.0) * smoothstep(0.10, 0.55, iter / 96.0) * 0.44 : 0.0;
    float inner = !esc ? (1.0 - smoothstep(0.0, pxJ * 1.9, minOrb)) * 0.34 : 0.0;
    float dots = 0.0;
    for (int k = 0; k < 4; k++) {
      float aK = animT * 0.52 + float(k) * 1.5708;
      float radK = 0.44 + 0.14 * sin(animT * 0.4 + float(k) * 1.7);
      float dd = length(p - vec2(cos(aK) * radK, sin(aK) * radK * 0.84));
      float pulse = 0.85 + 0.25 * sin(animT * 5.8 + float(k) * 1.9);
      dots += exp(-(dd * dd) / max(1e-7, pow(px * 2.8 * pulse, 2.0)));
    }
    return vec3(sat(edge + cont + inner), esc ? exp(-de / max(pxJ * 8.5, 0.004)) * 0.25 : 0.0, sat(dots));
  } else if (fType == 1) {
    float zoomCycle = alive ? (0.5 - 0.5 * cos(animT * 0.24)) : 0.08;
    float zoom = 0.72 * exp(zoomCycle * 3.2);
    vec2 target = mix(vec2(-0.52, 0.0), vec2(-0.7453, 0.1127), pow(zoomCycle, 0.75));
    vec2 c = target + (p * 1.15) / zoom;
    vec2 z = vec2(0.0), dz = vec2(0.0);
    float iter = 0.0;
    for (int i = 0; i < 104; i++) {
      if (dot(z, z) > 256.0) break;
      dz = 2.0 * vec2(z.x * dz.x - z.y * dz.y, z.x * dz.y + z.y * dz.x) + vec2(1.0, 0.0);
      z = vec2(z.x * z.x - z.y * z.y + c.x, 2.0 * z.x * z.y + c.y);
      iter += 1.0;
    }
    float r = length(z), dr = max(1e-6, length(dz));
    bool esc = iter < 103.5;
    float de = esc ? (0.5 * log(max(1.0001, r)) * r / dr) : 0.0;
    float pxC = px * 1.15 / zoom;
    float lace = esc ? (1.0 - smoothstep(pxC * 0.40, pxC * 1.85, de)) : 0.0;
    float band = esc ? pow(sat(0.5 + 0.5 * cos(iter * 0.65)), 12.0) * smoothstep(0.08, 0.55, iter / 104.0) * 0.44 : 0.0;
    float dots = 0.0;
    for (int k = 0; k < 3; k++) {
      float th = animT * 0.55 + float(k) * 2.0944;
      vec2 card = 0.5 * vec2(cos(th), sin(th)) - 0.25 * vec2(cos(2.0 * th), sin(2.0 * th));
      float dd = length(c - card);
      float pulse = 0.85 + 0.25 * sin(animT * 6.0 + float(k) * 2.1);
      dots += exp(-(dd * dd) / max(1e-7, pow(pxC * 3.1 * pulse, 2.0)));
    }
    return vec3(sat(lace + band), esc ? exp(-de / max(pxC * 10.0, 1e-5)) * 0.24 : 0.0, sat(dots));
  } else {
    float rot = animT * 0.10;
    float cr = cos(rot), sr = sin(rot);
    vec2 q = vec2(cr * p.x - sr * p.y, sr * p.x + cr * p.y) * 0.88;
    float a = atan(q.y, q.x) + 1.5707963;
    float sector = 2.0943951;
    a = abs(fract(a / sector + 0.5) - 0.5) * sector;
    vec2 kp = vec2(sin(a), cos(a)) * length(q);
    float halfE = 0.72;
    kp.y -= 0.41569; kp /= halfE;
    float curIter = alive ? (1.0 + 3.8 * (0.5 - 0.5 * cos(animT * 0.46))) : 4.2;
    int loIter = clamp(int(floor(curIter)), 0, 5);
    int hiIter = clamp(loIter + 1, 0, 5);
    vec2 nFold = vec2(0.8660254, -0.5);
    float sc = 1.0;
    float distLo = segDist(kp, vec2(-1.0, 0.0), vec2(1.0, 0.0));
    float distHi = distLo;
    for (int i = 1; i <= 5; i++) {
      kp.x = abs(kp.x);
      kp -= 2.0 * min(0.0, dot(kp - vec2(0.3333333, 0.0), nFold)) * nFold;
      kp.x -= 0.6666667; kp *= 3.0; sc *= 3.0;
      float dNow = segDist(kp, vec2(-1.0, 0.0), vec2(1.0, 0.0)) / sc;
      if (i == loIter) distLo = dNow;
      if (i == hiIter) distHi = dNow;
    }
    float dist = mix(distLo, distHi, fract(curIter)) * halfE;
    vec2 q2 = vec2(cr * p.x + sr * p.y, -sr * p.x + cr * p.y) * 1.65;
    float a2 = abs(fract((atan(q2.y, q2.x) + 0.5236) / sector + 0.5) - 0.5) * sector;
    vec2 kp2 = vec2(sin(a2), cos(a2)) * length(q2);
    kp2.y -= 0.41569; kp2 /= halfE;
    float sc2 = 1.0;
    for (int i = 1; i <= 3; i++) {
      kp2.x = abs(kp2.x);
      kp2 -= 2.0 * min(0.0, dot(kp2 - vec2(0.3333333, 0.0), nFold)) * nFold;
      kp2.x -= 0.6666667; kp2 *= 3.0; sc2 *= 3.0;
    }
    float dist2 = segDist(kp2, vec2(-1.0, 0.0), vec2(1.0, 0.0)) / sc2 * halfE / 1.88;
    float lineW = px * 0.96;
    float line = max(1.0 - smoothstep(lineW * 0.45, lineW * 1.6, dist),
                     0.58 * (1.0 - smoothstep(lineW * 0.45, lineW * 1.6, dist2)));
    float dots = 0.0;
    for (int k = 0; k < 6; k++) {
      float ta = rot + float(k) * 1.0472 + 0.16 * sin(animT * 0.8 + float(k));
      vec2 tip = vec2(cos(ta), sin(ta)) * (0.94 * (0.86 + 0.12 * cos(animT * 0.46)));
      float dd = length(p - tip);
      float pulse = 0.85 + 0.25 * sin(animT * 6.2 + float(k) * 1.1);
      dots += exp(-(dd * dd) / max(1e-7, pow(px * 2.9 * pulse, 2.0)));
    }
    return vec3(line, exp(-dist / max(px * 8.0, 0.004)) * 0.28, sat(dots));
  }
}

// --- Poincaré Hyperbolic {7,3} Disk (Track B) ---
vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec2 cdiv(vec2 a, vec2 b) { return vec2(a.x * b.x + a.y * b.y, a.y * b.x - a.x * b.y) / max(dot(b, b), 1e-8); }
vec2 mobius(vec2 z, vec2 a) { return cdiv(z - a, vec2(1.0, 0.0) - cmul(vec2(a.x, -a.y), z)); }

vec3 poincareEval(vec2 pUV, float aspect, float scale, float t, bool alive) {
  vec2 p = (pUV - 0.5) * vec2(aspect, 1.0) * 2.15 / clamp(scale, 0.4, 2.5);
  float px = max(0.0005, max(fwidth(p.x), fwidth(p.y)));
  float r = length(p);
  float rim = 1.0 - smoothstep(px * 0.6, px * 1.7, abs(r - 0.985));
  if (r >= 0.992) return vec3(rim * 0.7, 0.0, 0.0);
  float animT = alive ? t : 0.0;
  vec2 drift = alive ? vec2(0.32 * sin(animT * 0.24), 0.28 * cos(animT * 0.19)) : vec2(0.0);
  vec2 z = mobius(p, drift);
  float P = PI / 7.0;
  float rin = 0.45345; // tanh(0.5 * acosh(cos(pi/3)/sin(pi/7)))
  float c0 = (1.0 + rin * rin) / (2.0 * rin);
  float rSide = sqrt(c0 * c0 - 1.0);
  float d = 1e6;
  float jac = max(1e-4, length(vec2(1.0, 0.0) - cmul(vec2(drift.x, -drift.y), p)));
  jac = (1.0 - dot(drift, drift)) / (jac * jac);
  for (int i = 0; i < 36; i++) {
    if (jac * px > 0.45) break;
    float ang = atan(z.y, z.x + 1e-12);
    float wrapped = mod(ang + P, 2.0 * P) - P;
    float rr = length(z);
    z = rr * vec2(cos(abs(wrapped)), sin(abs(wrapped)));
    vec2 v = z - vec2(c0, 0.0);
    float len2 = max(dot(v, v), 1e-8);
    d = min(d, abs(sqrt(len2) - rSide) / jac);
    if (len2 >= rSide * rSide * 0.999) break;
    z = vec2(c0, 0.0) + v * (rSide * rSide / len2);
    jac *= rSide * rSide / len2;
  }
  float line = max(rim, 1.0 - smoothstep(px * 0.75, px * 1.65, d));
  float dots = 0.0;
  for (int k = 0; k < 5; k++) {
    float a = animT * 0.42 + float(k) * (TAU / 5.0);
    vec2 sp = vec2(cos(a), sin(a)) * (0.52 + 0.24 * sin(animT * 0.6 + float(k)));
    float dd = length(p - sp);
    float pulse = 0.85 + 0.25 * sin(animT * 5.8 + float(k) * 1.4);
    dots += exp(-(dd * dd) / max(1e-7, pow(px * 2.9 * pulse, 2.0)));
  }
  return vec3(line, exp(-d / max(px * 7.0, 0.004)) * 0.22, sat(dots));
}

// --- Chladni Acoustic Resonance Plates (Track C) ---
vec3 chladniEval(vec2 pUV, float scale, float t, bool alive) {
  vec2 p = (pUV - 0.5) / clamp(scale, 0.45, 2.4) + 0.5;
  float animT = alive ? t * 0.35 : 0.0;
  float phase = animT;
  float blend = fract(phase);
  blend = blend * blend * (3.0 - 2.0 * blend);
  int mIdx = int(mod(floor(phase), 4.0));
  float nA = 3.0, mA = 5.0, nB = 4.0, mB = 7.0;
  if (mIdx == 1) { nA = 4.0; mA = 7.0; nB = 5.0; mB = 2.0; }
  else if (mIdx == 2) { nA = 5.0; mA = 2.0; nB = 6.0; mB = 3.0; }
  else if (mIdx == 3) { nA = 6.0; mA = 3.0; nB = 3.0; mB = 5.0; }
  float fA = cos(nA * PI * p.x) * cos(mA * PI * p.y) - cos(mA * PI * p.x) * cos(nA * PI * p.y);
  float fB = cos(nB * PI * p.x) * cos(mB * PI * p.y) + cos(mB * PI * p.x) * cos(nB * PI * p.y);
  float f = mix(fA, fB, blend);
  float fw = max(1e-5, fwidth(f));
  float hair = 1.0 - smoothstep(0.55 * fw, 1.45 * fw, abs(f));
  float grain = hash21(floor(p * 320.0));
  float sand = exp(-abs(f) / (fw * 6.0)) * step(0.58, grain) * 0.45;
  float px = max(0.0005, max(fwidth(p.x), fwidth(p.y)));
  float dots = 0.0;
  for (int k = 0; k < 4; k++) {
    float a = (alive ? t : 0.0) * 0.48 + float(k) * 1.5708;
    vec2 sp = vec2(0.5 + 0.30 * cos(a), 0.5 + 0.30 * sin(a * 1.5));
    float dd = length(p - sp);
    dots += exp(-(dd * dd) / max(1e-7, pow(px * 2.8, 2.0)));
  }
  return vec3(sat(hair + sand), exp(-abs(f) / max(fw * 9.0, 0.01)) * 0.20, sat(dots));
}

// --- Penrose 5-Fold Quasicrystal (Track D) ---
vec3 penroseEval(vec2 pUV, float aspect, float scale, float t, bool alive) {
  vec2 point = (pUV - 0.5) * vec2(aspect, 1.0) * (10.5 / clamp(scale, 0.45, 2.4));
  float px = max(0.002, max(fwidth(point.x), fwidth(point.y)));
  float state = alive ? sin(t * 0.35) : 0.0;
  vec2 dirs[5];
  float shifts[5];
  vec2 bias = vec2(0.0);
  for (int f = 0; f < 5; f++) {
    float a = float(f) * TAU / 5.0;
    dirs[f] = vec2(cos(a), sin(a));
    shifts[f] = 0.21 * cos(a + 0.37) + 0.137 * sin(2.0 * a + 0.19) + state * 0.095 * sin(2.0 * a + 0.7);
    bias += (0.5 + shifts[f]) * dirs[f];
  }
  vec2 est = (point - bias) * 0.4;
  float minEdge = 10.0;
  float goldFlag = 0.0;
  for (int first = 0; first < 5; first++) {
    vec2 ax = dirs[first];
    for (int second = first + 1; second < 5; second++) {
      vec2 ot = dirs[second];
      float det = ax.x * ot.y - ax.y * ot.x;
      if (abs(det) < 1e-4) continue;
      vec2 near = floor(vec2(dot(est, ax) + shifts[first], dot(est, ot) + shifts[second]) + 0.5);
      for (int r = -1; r <= 1; r++) {
        for (int c = -1; c <= 1; c++) {
          vec2 lv = near + vec2(float(c), float(r));
          vec2 rhs = lv - vec2(shifts[first], shifts[second]);
          vec2 crossP = vec2(rhs.x * ot.y - rhs.y * ax.y, ax.x * rhs.y - ot.x * rhs.x) / det;
          vec2 corner = lv.x * ax + lv.y * ot;
          for (int k = 0; k < 5; k++) {
            if (k != first && k != second) {
              corner += ceil(dot(crossP, dirs[k]) + shifts[k]) * dirs[k];
            }
          }
          vec2 rel = point - corner;
          vec2 uv = vec2(rel.x * ot.y - rel.y * ot.x, ax.x * rel.y - ax.y * rel.x) / det;
          vec2 margin = min(uv, 1.0 - uv);
          if (min(margin.x, margin.y) >= -0.002) {
            minEdge = min(minEdge, max(0.0, min(margin.x, margin.y)) * abs(det));
            goldFlag = abs(dot(ax, ot)) < 0.45 ? 0.85 : 0.25;
          }
        }
      }
    }
  }
  float line = 1.0 - smoothstep(px * 0.55, px * 1.45, minEdge);
  return vec3(line, goldFlag * 0.22, 0.0);
}

void main() {
  vec3 n = normalize(vNorm + vec3(0.0, 0.0, 1e-6));
  bool back = !gl_FrontFacing;
  if (n.z < 0.0) n = -n;
  float backDim = back ? 0.86 : 1.0;

  vec2 uv = vUv;
  float hem = uLength - cutoutOffset(uv.x, uCutout, uTail);
  float edgePhys = min(uv.x, 1.0 - uv.x);
  float turnPhys = max(0.0, hem - uv.y);
  float aa = max(0.0003, max(fwidth(uv.x), fwidth(uv.y)) * 0.7);

  vec3 keyDir = normalize(vec3(-0.56, -0.38, 0.82));
  float direct = sat(dot(n, keyDir));
  float grazing = pow(1.0 - sat(n.z), 1.65);
  float pileLight = 0.70 + 0.30 * sat(dot(n, normalize(vec3(-0.6, -0.48, 0.14))));

  // Classic Mantle Silk (1) & Natural Linen (2) using authentic hooded stamp texture
  if (uStyle == 1 || uStyle == 2) {
    vec2 stampUv = vec2(uv.x, clamp(uv.y / max(0.05, hem), 0.0, 1.0));
    float gloss = uStyle == 1 ? 1.0 : 0.18;
    float diffuse = max(0.0, dot(n, normalize(vec3(-0.48, -0.33, 0.80))));
    float shine = pow(max(0.0, dot(n, normalize(vec3(-0.46, -0.26, 0.90)))), 18.0) * gloss;
    vec2 yarn = stampUv * vec2(660.0, 720.0);
    float warp = sin(yarn.x * TAU), weft = sin(yarn.y * TAU);
    float twill = sin((yarn.x - yarn.y) * 2.094);
    float pile = mix(warp, weft, smoothstep(-0.4, 0.4, twill));
    float bias = sin(stampUv.y * 210.0 + stampUv.x * 30.0) * 0.006;
    vec3 silkLight = vec3(0.99, 0.79, 0.63) * pow(clamp(1.0 - abs(dot(n, normalize(vec3(0.78, -0.03, 0.62)))), 0.0, 1.0), 6.0) * 0.13 * gloss;
    vec3 col = texture(uStampTex, stampUv).rgb * (0.50 + 0.58 * diffuse + 0.037 * uThreadDetail * pile + bias)
             + vec3(0.23, 0.17, 0.11) * shine + silkLight;
    fragColor = vec4(col * backDim, uOpacity);
    return;
  }

  // Open Net (8): transparent bias-cut diamond strands
  vec2 weaveUV = vec2(uv.x - 0.5, uv.y) * (uRepeats / uScale);
  if (uStyle == 8) {
    vec2 bias = vec2(weaveUV.x + weaveUV.y, weaveUV.x - weaveUV.y) * 0.70710678;
    vec3 netDye = uDye == 0 ? vec3(0.62, 0.64, 0.70) :
                  uDye == 1 ? vec3(0.86, 0.42, 0.42) :
                  uDye == 2 ? vec3(0.38, 0.74, 0.56) :
                  uDye == 3 ? vec3(0.48, 0.66, 0.90) : mix(uTint, vec3(1.0), 0.18);
    vec4 yarn = wovenSurface(bias, n, netDye, true);
    float a = yarn.a * uOpacity;
    if (a < 0.01) discard;
    fragColor = vec4(yarn.rgb * backDim, a);
    return;
  }

  // Dye palettes for Velvet / Metals / Glass
  vec3 shadowCol = uDye == 0 ? vec3(0.014, 0.014, 0.018) :
                   uDye == 1 ? vec3(0.055, 0.011, 0.022) :
                   uDye == 2 ? vec3(0.010, 0.036, 0.022) :
                   uDye == 3 ? vec3(0.014, 0.024, 0.058) : uTint * 0.16;
  vec3 faceCol   = uDye == 0 ? vec3(0.088, 0.088, 0.098) :
                   uDye == 1 ? vec3(0.300, 0.072, 0.104) :
                   uDye == 2 ? vec3(0.058, 0.195, 0.118) :
                   uDye == 3 ? vec3(0.084, 0.120, 0.245) : uTint * 0.82;
  vec3 napCol    = uDye == 0 ? vec3(0.22, 0.21, 0.25) :
                   uDye == 1 ? vec3(0.34, 0.15, 0.18) :
                   uDye == 2 ? vec3(0.14, 0.23, 0.17) :
                   uDye == 3 ? vec3(0.18, 0.20, 0.30) : mix(uTint * 0.46, vec3(0.55), 0.15);
  vec3 dyeTint   = uDye == 0 ? vec3(1.0) :
                   uDye == 1 ? vec3(0.92, 0.45, 0.50) :
                   uDye == 2 ? vec3(0.44, 0.82, 0.62) :
                   uDye == 3 ? vec3(0.48, 0.64, 0.94) : uTint;

  // Metals & Glass finishes (10..19)
  if (uStyle >= 10 && uStyle <= 19) {
    vec2 phys = uv / uScale;
    vec2 gUV = vec2((uv.x - 0.5) / uScale + 0.5, uv.y / uScale);
    vec3 ground = faceCol * (0.55 + 0.65 * direct);
    vec4 fin = vec4(ground, 1.0);
    if (uStyle == 10) fin = vec4(threadFinish(weaveUV * 1.85, n, ground, false), 1.0);
    else if (uStyle == 11) fin = vec4(threadFinish(weaveUV * 1.85, n, ground, true), 1.0);
    else if (uStyle == 12) fin = chainmailSurface(phys, n, dyeTint);
    else if (uStyle == 13) fin = scaleSurface(phys, n, dyeTint);
    else if (uStyle == 14) fin = goldworkSurface(uv, uLength - uTail * float(uCutout != 0), n, dyeTint);
    else if (uStyle == 15) fin = vec4(sheetFinish(phys, n, dyeTint, false), 1.0);
    else if (uStyle == 16) fin = vec4(sheetFinish(phys, n, dyeTint, true), 1.0);
    else if (uStyle == 17) fin = roseGlass(gUV, uLength / uScale, n, dyeTint);
    else if (uStyle == 18) fin = slabGlass(gUV, uLength / uScale, n, dyeTint);
    else if (uStyle == 19) fin = dichroicGlass(gUV, uLength / uScale, n, dyeTint);

    if (uAlive > 0.5 && uStyle >= 17) {
      float shimmer = 0.5 + 0.5 * sin(uv.x * 7.0 + uv.y * 4.5 - uTime * uSpeed * 1.4);
      fin.rgb *= (0.92 + 0.20 * shimmer);
    }
    float a = fin.a * uOpacity;
    if (a < 0.01) discard;
    fragColor = vec4(fin.rgb * backDim, a);
    return;
  }

  // 4K Micro-Pile Velvet Base (styles 0, 3, 9, 20..27)
  vec3 body = mix(shadowCol, faceCol, pow(direct, 1.38) * 0.86) + napCol * grazing * pileLight * 1.24;
  vec2 fineYarn = uv * vec2(740.0, 520.0);
  float weaveFade = 1.0 - smoothstep(0.35, 1.4, max(fwidth(fineYarn.x), fwidth(fineYarn.y)));
  float microPile = velvetFbm(uv * vec2(135.0, 108.0));
  float fineWeave = (smoothNoise(fineYarn + vec2(uv.y * 40.0, 0.0)) - 0.5) * weaveFade;
  float warpRib = sin(uv.x * 1600.0) * 0.032 * weaveFade;
  float napFlow = sin(uv.x * 11.0 + sin(uv.y * 4.5)) * 0.20 + velvetFbm(uv * 15.0) * 0.30;
  body *= 1.0 + (fineWeave * 0.22 + microPile * 0.24 + warpRib + napFlow * 0.09);

  // Self-coloured damask
  vec2 tile = (uv / uScale) * vec2(12.0, 11.0);
  tile.x += 0.5 * mod(floor(tile.y), 2.0);
  vec2 petal = fract(tile) - 0.5;
  float leaf = abs(petal.x + 0.42 * petal.y) + pow(abs(petal.y), 1.5);
  float motif = satinLine(leaf - 0.245, 0.034, min(0.08, aa * 12.0 / uScale));
  body += body * motif * (0.03 + 0.11 * grazing);

  // Antique-gold double-braid trim following exact cutout hem
  float twist = 0.002 * sin(uv.y * 320.0);
  float border = max(satinLine(edgePhys - 0.026 - twist, 0.0040, aa),
                     satinLine(edgePhys - 0.042, 0.0022, aa));
  float stitch = length(vec2((edgePhys - 0.062) * 1.6, (fract(uv.y * 34.0) - 0.5) / 34.0));
  border = max(border, 0.84 * satinLine(stitch, 0.0036, aa));
  border = max(border, max(satinLine(turnPhys - 0.034, 0.0038, aa),
                           satinLine(turnPhys - 0.054, 0.0020, aa)));

  float animT = uTime * uSpeed;
  float usable = max(0.15, uLength - (uCutout == 0 ? 0.0 : uTail) - 0.12);
  float badgeScale = clamp(usable * 1.15, 0.32, 0.88) * uScale;
  if (uAlive > 0.5 && (uStyle == 0 || uStyle == 3)) badgeScale *= (1.0 + 0.04 * sin(animT * 1.3));
  vec2 emblem = vec2(uv.x - 0.5, uv.y - 0.06 - usable * 0.44) / badgeScale;
  float crest = 0.0;

  if (uStyle == 0 && abs(emblem.x) < 0.22 && abs(emblem.y) < 0.26) {
    crest = embroidery(emblem, aa / badgeScale);
  }
  if (uStyle == 3) {
    float glint = pow(sat(dot(n, normalize(vec3(-0.36, 0.03, 0.93)))), 16.0);
    vec3 sBase = uDye == 4 ? uTint * 0.22 : vec3(0.012, 0.075, 0.108);
    vec3 sFace = uDye == 4 ? uTint : vec3(0.105, 0.40, 0.49);
    body = mix(sBase, sFace, direct * 0.74) + glint * vec3(0.08, 0.19, 0.22);
    body *= 1.0 + (fineWeave * 0.14 + microPile * 0.12);
    vec2 q = vec2(abs(emblem.x), emblem.y);
    float forks = min(segDist(q, vec2(0.197, -0.17), vec2(0.088, -0.015)),
                      segDist(q, vec2(0.088, -0.015), vec2(0.192, 0.155)));
    crest = max(satinLine(forks, 0.014, aa / badgeScale),
                1.0 - smoothstep(0.082 - aa / badgeScale, 0.082 + aa / badgeScale, starShape(emblem)));
  }

  float bullion = 0.5 + 0.5 * sin((uv.y * 1.8 + uv.x) * 820.0);
  vec3 stitchColor = mix(vec3(0.14, 0.12, 0.10), vec3(0.62, 0.55, 0.44), sat(0.20 + 0.56 * direct + 0.27 * grazing));
  if (uStyle == 3) stitchColor = mix(vec3(0.52, 0.33, 0.12), vec3(1.0, 0.85, 0.50), direct);
  stitchColor *= 0.88 + 0.12 * mix(0.5, bullion, weaveFade);
  vec3 color = mix(body, stitchColor, max(crest, border * 0.78));

  // Grid Cloth (9): woven grid over opaque velvet
  if (uStyle == 9) {
    vec3 gridDye = mix(dyeTint, vec3(0.95, 0.88, 0.74), 0.35);
    vec4 grid = wovenSurface(weaveUV, n, gridDye, false);
    color = mix(color, grid.rgb, grid.a * 0.92);
  }

  // Alive 8K Math & Fractals (20..27)
  if (uStyle >= 20 && uStyle <= 27) {
    float edging = smoothstep(0.056, 0.078, edgePhys) * smoothstep(0.052, 0.078, turnPhys);
    if (edging > 0.001) {
      vec3 crispSilver = mix(vec3(0.80, 0.85, 0.94), vec3(1.0, 0.99, 0.97), direct);
      vec3 warmGold = mix(vec3(0.86, 0.68, 0.35), vec3(1.0, 0.92, 0.68), direct);
      vec3 threadTint = mix(crispSilver, warmGold, uDetail);
      vec3 litThread = threadTint * (0.74 + 0.32 * direct + 0.16 * grazing);

      float padX = 0.064, padTop = 0.055;
      float availW = 1.0 - 2.0 * padX;
      float availH = max(0.15, uLength - padTop - (uCutout == 0 ? 0.06 : uTail * 0.68 + 0.06));
      vec2 pUV = vec2((uv.x - padX) / availW, (uv.y - padTop) / availH);
      float inside = (pUV.x >= 0.0 && pUV.x <= 1.0 && pUV.y >= 0.0 && pUV.y <= 1.0) ? 1.0 : 0.0;
      float aspect = availW / availH;
      bool isAlive = uAlive > 0.5;

      if (uStyle == 20) {
        float cellSize = 0.155 * uScale;
        vec2 gUV = vec2((uv.x - 0.5) / cellSize, (uv.y - 0.04) / cellSize);
        float pxG = max(fwidth(gUV.x), fwidth(gUV.y));
        float strokeW = clamp(pxG * 1.25, 0.006, 0.022);
        float nbAA = clamp(pxG * 0.95, 0.004, 0.016);
        float ink = liveNotebookInk(gUV, isAlive ? animT : 0.0, isAlive ? 0.85 : 0.0, nbAA, strokeW);
        color = mix(color, litThread, sat(ink * 1.1) * edging);
      } else if (uStyle >= 21 && uStyle <= 23 && inside > 0.5) {
        vec3 fv = liveFractalEval(pUV, aspect, uStyle - 21, uScale, animT, isAlive);
        color = mix(color, litThread, sat(fv.x) * edging);
        color += litThread * fv.y * 0.38 * edging;
        color = mix(color, vec3(1.0), sat(fv.z) * edging);
      } else if (uStyle == 24 && inside > 0.5) {
        vec3 pv = poincareEval(pUV, aspect, uScale, animT, isAlive);
        color = mix(color, litThread, sat(pv.x) * edging);
        color += litThread * pv.y * 0.35 * edging;
        color = mix(color, vec3(1.0), sat(pv.z) * edging);
      } else if (uStyle == 25 && inside > 0.5) {
        vec3 cv = chladniEval(pUV, uScale, animT, isAlive);
        color = mix(color, litThread, sat(cv.x) * edging);
        color += litThread * cv.y * 0.35 * edging;
        color = mix(color, vec3(1.0), sat(cv.z) * edging);
      } else if (uStyle == 26 && inside > 0.5) {
        vec3 qv = penroseEval(pUV, aspect, uScale, animT, isAlive);
        vec3 qCol = mix(litThread, warmGold * (0.76 + 0.32 * direct), qv.y * 2.5);
        color = mix(color, qCol, sat(qv.x) * edging);
      } else if (uStyle == 27) {
        vec2 bUV = vec2(uv.x, clamp(uv.y / uLength, 0.0, 1.0));
        vec4 tr = texture(uLiveTex, bUV);
        float lum = max(tr.r, tr.a);
        color = mix(color, litThread, sat(lum * 1.15) * edging);
        color += litThread * max(0.0, lum - 0.85) * 0.30 * edging;
        // 4 razor-sharp pulsating white spearhead dots
        for (int hi = 0; hi < 4; hi++) {
          vec4 h = uHeads[hi];
          vec2 delta = (bUV - h.xy) * vec2(1.0, uLength);
          float dist = length(delta);
          float pulse = 1.0 + 0.26 * sin(animT * 6.4 + float(hi) * 1.618);
          float coreR = max(0.0022, h.w) * (0.85 + 0.16 * pulse);
          float haloR = coreR * 2.6 * pulse;
          float core = exp(-(dist * dist) / max(1e-8, coreR * coreR));
          float halo = exp(-dist / max(1e-6, haloR)) * 0.45;
          float spoke = exp(-abs(delta.x) / (coreR * 0.65) - abs(delta.y) / (haloR * 0.85))
                      + exp(-abs(delta.y) / (coreR * 0.65) - abs(delta.x) / (haloR * 0.85));
          color += vec3(0.96, 0.98, 1.0) * (halo + clamp(spoke * 0.24 * pulse, 0.0, 0.6)) * edging;
          color = mix(color, vec3(1.0), sat(core * 1.4) * edging);
        }
      }
    }
  }

  fragColor = vec4(color * backDim, uOpacity);
}
`;

export function makeClassicStamp(variant) {
  const tex = document.createElement('canvas');
  tex.width = 2048;
  tex.height = 2048;
  const c = tex.getContext('2d');
  c.scale(2, 2);
  const base = variant === 'linen' ? '#d4be8c' : '#a23224';
  const ink = variant === 'linen' ? '#373729' : '#f5d6a1';
  c.fillStyle = base;
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = c.fillStyle = ink;
  for (const [inset, lw] of [[34, 2], [44, 7], [60, 2], [88, 1]]) {
    c.lineWidth = lw;
    c.strokeRect(inset, inset, 1024 - 2 * inset, 1024 - 2 * inset);
  }
  for (let side = 0; side < 4; side++) {
    c.save();
    c.translate(512, 512);
    c.rotate((side * Math.PI) / 2);
    for (let x = -427; x < 435; x += 18) {
      c.beginPath();
      c.moveTo(x, -438); c.lineTo(x + 5, -445); c.lineTo(x + 10, -438); c.lineTo(x + 5, -431);
      c.fill();
    }
    c.restore();
  }
  c.translate(512, 493);
  const shape = (d, fill) => { c.fillStyle = fill; c.fill(new Path2D(d)); };
  c.strokeStyle = ink;
  c.lineWidth = 2.4;
  c.beginPath();
  c.arc(0, -15, 212, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI) / 32;
    const rad = i % 8 === 0 ? 246 : i % 4 === 0 ? 233 : 221;
    c.beginPath();
    c.moveTo(215 * Math.sin(a), -15 + 215 * Math.cos(a));
    c.lineTo(rad * Math.sin(a), -15 + rad * Math.cos(a));
    c.stroke();
  }
  shape('M -169 172 Q -105 63 -88 -57 Q -77 -124 -16 -186 Q 57 -170 90 -92 Q 108 -24 107 35 Q 110 109 172 174 Q 98 182 44 162 Q -3 219 -70 166 Q -113 192 -169 172 Z', ink);
  shape('M -64 -47 Q -45 -110 -10 -144 Q 41 -126 68 -49 Q 34 -80 -2 -60 Q -45 -33 -59 31 Q -70 12 -64 -47 Z', base);
  shape('M -14 -64 Q 8 -88 44 -70 Q 34 -27 3 -13 Q -10 -23 -14 -64 Z', base);
  shape('M -76 147 Q -48 95 -47 54 Q -43 112 -62 156 Z M 82 140 Q 48 95 42 50 Q 40 110 68 147 Z', base);
  c.fillStyle = ink;
  c.textAlign = 'center';
  c.font = 'italic 64px Baskerville, Georgia, serif';
  c.fillText('calmmage', 0, 360);
  c.font = '20px Georgia';
  c.fillText('✦', 0, -310);
  return tex;
}
