// Star particles: positions live in a float texture, stepped on the GPU by the same velocity as the gas.

import {PUSH} from "./sim-shaders"

export const UPDATE = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uState, uVel;
uniform vec2 uTexel;
uniform float uDt, uSeed;
out vec4 o;
${PUSH}
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
void main() {
  vec4 s = texelFetch(uState, ivec2(gl_FragCoord.xy), 0);
  float id = s.w;
  float follow = mix(0.6, 1.0, fract(id * 13.17));
  vec2 v = texture(uVel, s.xy).xy + push(s.xy);
  s.xy += uDt * v * uTexel * follow;
  s.z -= uDt / mix(10.0, 28.0, fract(id * 7.31));
  if (s.z <= 0.0 || s.x < 0.004 || s.y < 0.004 || s.x > 0.996 || s.y > 0.996) {
    vec2 k = gl_FragCoord.xy + uSeed * vec2(17.13, 31.71);
    s.xy = vec2(hash12(k), hash12(k + 91.7));
    s.z = 1.0;
  }
  o = s;
}`

export const DRAW_VS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uState, uDye;
uniform int uW;
uniform float uPx, uTime, uGain;
uniform vec2 uLook;
out vec3 vCol;
void main() {
  vec4 s = texelFetch(uState, ivec2(gl_VertexID % uW, gl_VertexID / uW), 0);
  float id = s.w;
  float m = pow(fract(id * 91.7), 60.0);         // magnitude: a few bright, a crowd of faint
  float depth = fract(id * 53.3);                // 0 = behind the dust, 1 = in front of it
  vec4 d = texture(uDye, s.xy);
  float veil = exp(-d.g * 3.2 * (1.0 - depth));  // dust lanes swallow the stars behind them
  float fade = smoothstep(0.0, 0.15, s.z) * smoothstep(1.0, 0.94, s.z);
  float tw = 0.8 + 0.2 * sin(uTime * (1.3 + 3.0 * fract(id * 7.7)) + id * 300.0);
  float temp = fract(id * 31.1);
  vec3 col = temp < 0.6 ? vec3(0.6, 0.75, 1.0) : temp < 0.88 ? vec3(1.0, 0.93, 0.82) : vec3(1.0, 0.62, 0.4);
  vCol = col * (0.02 + 2.2 * m + 0.14 * d.r / (1.0 + 0.4 * d.r)) * fade * veil * tw * uGain;
  vec2 pos = s.xy + uLook * (depth - 0.5) * 0.014;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = (1.0 + 3.6 * m) * uPx;
}`

export const DRAW_FS = `#version 300 es
precision highp float;
in vec3 vCol;
out vec4 o;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  o = vec4(vCol * exp(-r2 * 3.0), 1.0);
}`
