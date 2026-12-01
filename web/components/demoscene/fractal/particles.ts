// GLSL: the light packets. Thousands of sprites, each born ahead of the camera, SNAPPED onto the fractal
// surface in the vertex shader (Newton steps on the same distance field), drifting along one shared flow
// so they crawl over the lace in streams. Drawn at full canvas resolution over the low-res raymarch and
// hidden behind nearer structure by the march's packed depth.
import {sceneSource} from "./scene"

export const particleVertex = (header: string) => /* glsl */ `#version 300 es
precision highp float;
${header}
layout(location = 0) in float aSeed;
uniform vec3 uRo, uFwd, uRight, uUp;
uniform float uFocal, uSpeed, uSize;
uniform vec2 uRes;
out vec3 vCol;
out float vT;
${sceneSource}

float h(float n) { return fract(sin(n * 91.3458 + 17.17) * 47453.5453); }

vec3 grad(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx)));
}

void main() {
  float s = aSeed;
  float life = 3.5 + 2.0 * h(s);
  float ph = h(s + 0.5) * life;
  float cyc = floor((uTime + ph) / life);
  float age = uTime + ph - cyc * life;
  float k = s * 1.618 + cyc * 7.31;
  // born in the view cone of the camera as it was at birth time
  float zb = (uTime - age) * uSpeed;
  vec3 rob = vec3(pathXY(zb), zb);
  vec3 fb = normalize(vec3(pathXY(zb + 2.2), zb + 2.2) - rob);
  vec3 rb = normalize(cross(vec3(0.0, 1.0, 0.0), fb));
  vec3 ub = cross(fb, rb);
  float dist = mix(0.9, 11.0, pow(h(k), 1.5));
  vec2 sp = (vec2(h(k + 1.0), h(k + 2.0)) * 2.0 - 1.0) * vec2(1.25, 0.8) * dist;
  vec3 p = rob + fb * dist + rb * sp.x + ub * sp.y;
  // one shared flow: streams run back along the corridor, curling around it
  vec3 flow = normalize(vec3(sin(p.y * 0.9 + 1.3), cos(p.x * 0.8), -1.6));
  p += flow * age * (0.45 + 0.35 * h(k + 3.0));
  // snap onto the surface (map() is a 0.3-scaled bound: undo it, damped)
  for (int i = ZERO; i < SNAP; i++) p -= grad(p) * map(p) * 2.6;
  float miss = abs(map(p)) * 3.3;
  vec3 v = p - uRo;
  float z = dot(v, uFwd);
  float fade = smoothstep(0.0, 0.7, age) * smoothstep(life, life - 1.2, age) * step(miss, 0.004 + 0.004 * z);
  if (z < 0.08 || fade < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  vec2 uv = vec2(dot(v, uRight), dot(v, uUp)) / z * uFocal;
  gl_Position = vec4(uv.x * uRes.y / uRes.x, uv.y, 0.0, 1.0);
  float r = (0.022 + 0.022 * h(k + 4.0)) / z * uFocal * uRes.y * 0.5;
  float e = wave(p) + 3.0 * pulses(p);
  gl_PointSize = clamp(r * uSize * (0.8 + 0.25 * e), 3.0, 30.0);
  float warm = step(0.9, h(k + 5.0));
  vec3 c = mix(vec3(0.22, 0.50, 1.0), vec3(1.0, 0.58, 0.26), warm);
  c = mix(c, vec3(0.75, 0.88, 1.0), clamp(e * 0.18, 0.0, 0.5));
  vCol = c * fade * (0.55 + 0.9 * e) * exp(-length(v) * 0.08);
  vT = length(v);
}
`

export const particleFragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vCol;
in float vT;
uniform sampler2D uDepth;
uniform vec2 uRes;
uniform float uCalm;
out vec4 fragColor;

void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  vec2 q = gl_FragCoord.xy / uRes;
  vec4 dp = texture(uDepth, q);
  float tS = (dp.r * 255.0 * 256.0 + dp.g * 255.0) / 65535.0 * 32.0;
  float vis = 1.0 - smoothstep(tS * 1.02 + 0.01, tS * 1.08 + 0.03, vT);
  float a = (exp(-r2 * 16.0) * 1.5 + exp(-r2 * 4.0) * 0.45) * vis;
  vec3 col = vCol * a + vec3(0.6, 0.75, 1.0) * exp(-r2 * 60.0) * vis * length(vCol) * 0.5;
  if (uCalm > 0.5 && uCalm < 1.5) col *= mix(0.4, 1.0, smoothstep(0.08, 0.62, q.x));
  if (uCalm > 1.5) col *= mix(0.45, 1.0, smoothstep(0.08, 0.6, q.y));
  fragColor = vec4(col, 1.0);
}
`

export const blitVertex = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const blitFragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uColor;
out vec4 fragColor;
void main() { fragColor = vec4(texture(uColor, vUv).rgb, 1.0); }
`
