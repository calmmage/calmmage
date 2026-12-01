// GLSL: raymarch, light and grade. One full-screen triangle, one fragment shader.
// Light: one warm key with real soft shadows, a cold sky fill under AO, a warm rim, the packets
// as local emitters, air that thickens with distance and glows where packets pass.
import {lightSource} from "./light"
import {sceneSource} from "./scene"

export const vertexSource = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

export type Quality = {steps: number; shadowSteps: number; iter: number; snap: number}

const mainSource = /* glsl */ `
void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  vec3 rd = normalize(uFwd * uFocal + uRight * uv.x + uUp * uv.y);
  vec3 ro = uRo;
  float pix = 1.4 / uRes.y / uFocal;  // pixel footprint per unit distance

  float t = 0.02;
  vec3 glowCol = vec3(0.0);
  bool hit = false;
  for (int i = ZERO; i < STEPS; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    // packets light the air around them (integrated over the step: independent of the step count)
    vec3 pk = packets(gP, gCell);
    float g = pk.z * exp(-pk.x * GF) * smoothstep(0.2, 1.0, 0.06 * gInv / (pix * t));
    if (g > 0.002) {
      float pw = wave(p) + 2.5 * pulses(p);
      glowCol += g * pw * mix(PACKET, HOT, clamp(pw * 0.25, 0.0, 1.0)) * min(d, 0.25) * exp(-t * 0.12);
    }
    if (d < pix * t) { hit = true; break; }
    t += d;
    if (t > 24.0) break;
  }
  glowCol *= GLOW;

  // the air: dark, lifting to a cold glow down the corridor and a warm one toward the key
  vec3 air = FOG + HAZE * vec3(0.05, 0.11, 0.22) * pow(max(dot(rd, uFwd), 0.0), 10.0)
                 + HAZE * vec3(0.16, 0.09, 0.04) * pow(max(dot(rd, KEY_DIR), 0.0), 5.0);
  vec3 col = air;
  if (hit) {
    vec3 p = ro + rd * t;
    map(p);
    vec2 pl2 = packetLight(pix * t);
    vec3 n = calcNormal(p, max(0.0006, pix * t * 0.7));
    float pl = pulses(p);
    float wv = wave(p);
    float occ = ambientOcc(p, n);
    float sh = softShadow(p + n * 0.004, KEY_DIR, 0.02);
    float dif = max(dot(n, KEY_DIR), 0.0);
    float fre = pow(clamp(1.0 + dot(n, rd), 0.0, 1.0), 3.0);
    vec3 hv = normalize(KEY_DIR - rd);
    float spe = pow(max(dot(n, hv), 0.0), 64.0) * dif * (0.3 + 0.7 * fre + 0.3);
    vec3 alb = vec3(0.13, 0.135, 0.155) * ALB;
    vec3 lin = vec3(0.0);
    lin += KEY * dif * sh;
    lin += FILL * (0.6 + 0.4 * n.y) * occ;
    lin += RIM * fre * occ * (0.3 + 0.7 * sh);
    lin += PACKET * pl2.y * (wv + 2.0 * pl) * 0.9;
    col = alb * lin;
    col += KEY * spe * sh * SPEC;
    // the packets themselves: emission, brightened by the waves and pulse fronts
    float e = wv + 3.0 * pl;
    col += pl2.x * mix(PACKET, HOT, clamp(e * 0.2, 0.0, 0.8)) * (0.45 + e * 0.8);
    // a pulse front lights the edges it passes
    col += mix(PACKET, HOT, 0.3) * pl * fre * occ * 0.6;
    // the click flare is a real point light on the structure around it
    float fage = uTime - uFlare.w;
    if (fage >= 0.0 && fage < 3.0) {
      vec3 lv = uFlare.xyz - p;
      float ll = dot(lv, lv);
      col += mix(HOT, PACKET, 0.35) * 2.2 * exp(-fage * 2.2) * max(dot(n, lv), 0.0) * inversesqrt(ll) / (1.0 + ll * 3.0);
    }
    // aerial perspective: far structure sinks into cold haze
    col = mix(col, air, 1.0 - exp(-t * FOGD));
  }
  col += glowCol;
  // the flare's bright core in the air where it was born
  vec3 fo = uFlare.xyz - ro;
  float ftc = dot(fo, rd);
  float fage = uTime - uFlare.w;
  if (fage >= 0.0 && fage < 3.0 && ftc > 0.0 && ftc < t) {
    float dl = length(fo - rd * ftc);
    col += mix(HOT, PACKET, 0.3) * exp(-fage * 3.0) * (0.02 / (dl * dl + 0.004) + exp(-dl * 6.0) * 0.4);
  }

  // calm the text area of the hero
  vec2 q = gl_FragCoord.xy / uRes;
  if (uCalm > 0.5 && uCalm < 1.5) col *= mix(0.45, 1.0, smoothstep(0.08, 0.62, q.x));
  if (uCalm > 1.5) col *= mix(0.5, 1.0, smoothstep(0.08, 0.6, q.y));
  col *= 1.0 - 0.35 * dot(q - 0.5, q - 0.5) * 2.0;

  // ACES fit, gamma, dither
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) / 255.0 * 2.0;
  fragColor = vec4(col, 1.0);
  float dv = floor(clamp((hit ? t : 32.0) / 32.0, 0.0, 1.0) * 65535.0);
  fragDepth = vec4(floor(dv / 256.0) / 255.0, mod(dv, 256.0) / 255.0, 0.0, 1.0);
}
`

/** Defines shared by the raymarch and the packet sprites (both evaluate the same distance field). */
export function header(q: Quality): string {
  return `#define ITER ${q.iter}
#define GLOW 1.5
#define HAZE 0.75
#define FOGD 0.13
#define SPEC 1.5
#define GF 40.0
#define STEPS ${q.steps}
#define SH_STEPS ${q.shadowSteps}
#define SNAP ${q.snap}`
}

export function fragmentSource(q: Quality): string {
  return `#version 300 es
precision highp float;
${header(q)}
layout(location = 0) out vec4 fragColor;
layout(location = 1) out vec4 fragDepth;  // march distance packed in 16 bits (r: high, g: low), 32 units
uniform vec2 uRes;
uniform vec3 uRo, uFwd, uRight, uUp;
uniform float uCalm;  // 0 lab · 1 hero laptop (text on the left) · 2 hero phone (text at the bottom)
uniform float uFocal;
uniform vec4 uFlare;  // the click flare: origin + birth time
${sceneSource}
${lightSource}
${mainSource}`
}
