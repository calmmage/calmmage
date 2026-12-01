// How the dye becomes deep space: light marched from a star behind the cloud, rims, reddening,
// shafts in a faint haze, cool self-glow, warm emission where it is hot and dense, a parallax sky.
import {NOISE} from "./sim-shaders"

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
`

// Transmittance from the star (and the supernova flash) to every texel: 22 jittered steps through
// dust (and a little gas). Dust absorbs blue more than red, so light that got through is warmer.
export const LIGHT = HEAD + `
uniform sampler2D uDye;
uniform vec2 uStar;
uniform vec3 uFlash;
uniform float uAspect;
const int N = 22;
float march(vec2 to, float j) {
  vec2 dv = to - vUv;
  float tau = 0.0;
  for (int i = 0; i < N; i++) {
    vec4 d = texture(uDye, vUv + dv * ((float(i) + j) / float(N)));
    tau += d.g + 0.22 * d.r;
  }
  return tau * length(dv * vec2(uAspect, 1.0)) / float(N);
}
void main() {
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 T = exp(-march(uStar, j) * vec3(4.2, 5.6, 7.6));
  float tf = uFlash.z > 0.001 ? exp(-march(uFlash.xy, j) * 5.0) : 0.0;
  o = vec4(T, tf);
}`

export const SCENE = HEAD + NOISE + `
uniform sampler2D uDye, uLight;
uniform vec2 uDyeTexel, uLightTexel, uLook, uStar;
uniform vec3 uFlash;
uniform float uAspect, uTime, uPxH, uStarZ, uKey;
const vec3 KEY = vec3(1.0, 0.82, 0.6);      // the one key light: a warm-white star behind the cloud
const vec3 TEAL = vec3(0.04, 0.4, 0.52);   // cool fill: the gas glowing on its own, teal where dense
const vec3 DEEP = vec3(0.09, 0.2, 0.55);   // ... and accent blue where thin
const vec3 WARM = vec3(1.0, 0.36, 0.2);    // hot, dense knots
const vec3 FLASH = vec3(0.75, 0.88, 1.0);

float dens(vec2 uv) { vec4 d = texture(uDye, uv); return d.g + 0.55 * d.r; }

vec3 starLayer(vec2 uv, float scale, float keep, float gain) {
  vec2 p = uv * vec2(uAspect, 1.0) * scale;
  vec2 i = floor(p);
  float h = hash12(i);
  if (h > keep) return vec3(0.0);
  vec2 c = vec2(hash12(i + 7.1), hash12(i + 3.3)) * 0.7 + 0.15;
  float px = length(fract(p) - c) * (1.0 / (scale * uPxH));
  float m = pow(hash12(i + 1.9), 4.0);
  float tw = 0.75 + 0.25 * sin(uTime * (0.7 + 2.0 * h) + h * 40.0);
  vec3 col = mix(vec3(0.6, 0.75, 1.0), vec3(1.0, 0.85, 0.7), step(0.7, hash12(i + 5.0)));
  return col * exp(-px * px * 1.6) * (0.08 + 1.4 * m) * tw * gain;
}

vec3 sky(vec2 uv) {
  vec3 c = vec3(0.0011, 0.0024, 0.0052);
  vec2 drift = vec2(uTime * 0.0012, 0.0);
  c += starLayer(uv + uLook * 0.004 + drift * 0.3, 210.0, 0.25, 0.3);
  c += starLayer(uv + uLook * 0.009 + drift * 0.6, 110.0, 0.22, 0.7);
  c += starLayer(uv + uLook * 0.016 + drift, 48.0, 0.14, 1.1);
  return c;
}

float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.25; }

float glare(vec2 rel, float i) {
  float r2 = dot(rel, rel), px = uPxH;
  float core = 0.00012 / (r2 + 0.000008) + 0.004 / (r2 * 80.0 + 0.01);
  float a = 0.38, ca = cos(a), sa = sin(a);
  vec2 q = abs(mat2(ca, sa, -sa, ca) * rel);
  float spikes = exp(-q.x / (1.1 * px)) * exp(-q.y * 38.0) + exp(-q.y / (1.1 * px)) * exp(-q.x * 38.0);
  return (core + spikes * 1.6) * i;
}

void main() {
  vec2 uv = vUv, asp = vec2(uAspect, 1.0);
  vec2 gp = uv + uLook * 0.006;  // the gas sits a little nearer than the sky: parallax on hover
  vec4 d = texture(uDye, gp);
  float gas = d.r / (1.0 + 0.35 * d.r), dust = d.g, heat = d.b / (1.0 + 0.5 * d.b);
  vec2 lt = uLightTexel * 1.5;
  vec4 L = 0.25 * (texture(uLight, gp + lt) + texture(uLight, gp - lt) + texture(uLight, gp + vec2(lt.x, -lt.y)) + texture(uLight, gp - vec2(lt.x, -lt.y)));

  vec2 rel = (uStar - gp) * asp;
  float z2 = uStarZ * uStarZ, r2 = dot(rel, rel);
  float I = z2 / (r2 + z2);
  float phase = hg(uStarZ * inversesqrt(r2 + z2), 0.62);
  vec3 key = KEY * L.rgb * I * phase * uKey;

  vec2 e = uDyeTexel * 6.0;
  vec2 g = vec2(dens(gp + vec2(e.x, 0.0)) - dens(gp - vec2(e.x, 0.0)), dens(gp + vec2(0.0, e.y)) - dens(gp - vec2(0.0, e.y)));
  vec3 n = normalize(vec3(-g * 2.2, 0.3));
  vec3 ldir = normalize(vec3(rel, -uStarZ * 0.6));
  float rim = pow(max(dot(n, ldir), 0.0), 1.4);

  float absorb = exp(-dust * 2.6);
  vec3 col = sky(uv) * absorb * exp(-gas * 0.5);
  col += mix(DEEP, TEAL, smoothstep(0.15, 0.9, gas)) * gas * 0.5 * mix(1.0, absorb, 0.6);
  // small grains scatter blue best: the lit gas turns blue-white, light that crossed dust stays gold
  col += key * vec3(0.5, 0.78, 1.2) * (gas * 0.95 + dust * 0.2 + 0.07);
  col += key * rim * (dust * 1.2 + gas * 0.5) * 1.6;
  col += WARM * (heat * 0.9 + 0.3 * smoothstep(0.6, 1.5, gas)) * (0.4 + 0.6 * absorb);

  if (uFlash.z > 0.001) {
    vec2 fr = (uFlash.xy - gp) * asp;
    float fi = 0.0025 / (dot(fr, fr) + 0.0025) * uFlash.z;
    col += FLASH * L.a * fi * (gas * 1.4 + dust * 0.6 + 0.04);
    col += FLASH * glare(fr, uFlash.z * 0.5);
  }
  col += KEY * glare((uStar - uv) * asp, uKey * 0.35) * exp(-dust * 1.2);
  o = vec4(col, 1.0);
}`
