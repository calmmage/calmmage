// Drawing: each agent is a tiny faceted dart oriented along its velocity. Seated agents lay flat on the
// structure like scales (their up = the slot normal), so the built form reads as one lit surface.
// One warm key light with a real shadow map (the swarm shadows itself and the ground), cool sky fill,
// blue rim, depth fog into the page colour.
import {hashGlsl, octGlsl} from "./glsl-common"

const agentGlsl = /* glsl */ `
in vec3 position;
in vec3 normal;
in float aIdx;
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform sampler2D tAux;
uniform vec2 uDim;
uniform float uSize;
${hashGlsl}
${octGlsl}
struct Agent { vec3 w; vec3 n; vec3 sn; float settle; float glow; float k; float e; };
Agent agent() {
  ivec2 c = ivec2(int(mod(aIdx, uDim.x)), int(floor(aIdx / uDim.x)));
  vec4 P = texelFetch(tPos, c, 0);
  vec4 V = texelFetch(tVel, c, 0);
  vec4 X = texelFetch(tAux, c, 0);
  Agent a;
  a.e = V.w;
  float dist = X.z;
  a.settle = a.e * (1.0 - smoothstep(0.03, 0.3, dist));
  a.glow = a.e * smoothstep(1.6, 0.4, dist) * smoothstep(0.12, 0.3, dist);
  a.k = X.w;
  a.sn = X.z < 8.0 ? octDecode(X.xy) : vec3(0.0, 1.0, 0.0);
  float spd = length(V.xyz);
  vec3 dir = spd > 1e-4 ? V.xyz / spd : vec3(0.0, 0.0, 1.0);
  float roll = (hash1(aIdx, 5.0) - 0.5) * 1.2;
  vec3 upRef = normalize(mix(vec3(sin(roll), 1.0, cos(roll) * 0.3), a.sn, a.settle));
  if (abs(dot(dir, upRef)) > 0.97) upRef = vec3(1.0, 0.0, 0.0);
  vec3 side = normalize(cross(dir, upRef));
  vec3 up = cross(side, dir);
  float s = uSize * (0.7 + 0.6 * hash1(aIdx, 6.0));
  vec3 l = position * s;
  l.z *= 1.0 + min(spd, 5.0) * 0.12 * (1.0 - a.settle);
  a.w = P.xyz + side * l.x + up * l.y + dir * l.z;
  a.n = normalize(side * normal.x + up * normal.y + dir * normal.z);
  return a;
}
`

export const shadowVertex = /* glsl */ `#version 300 es
precision highp float;
${agentGlsl}
uniform mat4 uShadowVP;
void main() {
  Agent a = agent();
  gl_Position = uShadowVP * vec4(a.w, 1.0);
}
`

export const shadowFragment = /* glsl */ `#version 300 es
precision highp float;
out vec4 fragColor;
void main() { fragColor = vec4(gl_FragCoord.z, 0.0, 0.0, 1.0); }
`

const shadowLookup = /* glsl */ `
uniform sampler2D tShadow;
uniform float uShadowTexel;
float shadowAt(vec4 sp, float bias, float spread) {
  vec3 q = sp.xyz / sp.w * 0.5 + 0.5;
  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 1.0;
  float lit = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    float d = texture(tShadow, q.xy + vec2(i, j) * uShadowTexel * spread).r;
    lit += q.z - bias > d ? 0.0 : 1.0;
  }
  return lit / 9.0;
}
`

const lightGlsl = /* glsl */ `
uniform vec3 uLight;
uniform vec3 uKey;
uniform vec3 uSky;
uniform vec3 uHorizon;
uniform vec3 uZenith;
uniform vec3 cameraPosition;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 fogged(vec3 col, vec3 w) {
  float d = length(w - cameraPosition);
  float f = 1.0 - exp(-max(d - 6.0, 0.0) * 0.085);
  return mix(col, uHorizon, f);
}
uniform vec2 uCalm;
// hero on laptop: a soft scrim keeps the text column quiet
vec3 present(vec3 c) {
  float calm = uCalm.x > 0.0 ? uCalm.y * smoothstep(0.62, 0.12, gl_FragCoord.x / uCalm.x) : 0.0;
  return pow(aces(c * 1.1 * (1.0 - calm)), vec3(1.0 / 2.2));
}
`

export const dartVertex = /* glsl */ `#version 300 es
precision highp float;
${agentGlsl}
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 uShadowVP;
out vec3 vN;
out vec3 vW;
out vec4 vS;
out float vSettle;
out float vGlow;
out float vK;
out float vTint;
void main() {
  Agent a = agent();
  vN = normalize(mix(a.n, a.sn, a.settle * 0.5));
  vW = a.w;
  vS = uShadowVP * vec4(a.w, 1.0);
  vSettle = a.settle;
  vGlow = a.glow;
  vK = a.k;
  vTint = hash1(aIdx, 7.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(a.w, 1.0);
}
`

export const dartFragment = /* glsl */ `#version 300 es
precision highp float;
${shadowLookup}
${lightGlsl}
uniform float uT;
uniform float uHold;
in vec3 vN;
in vec3 vW;
in vec4 vS;
in float vSettle;
in float vGlow;
in float vK;
in float vTint;
out vec4 fragColor;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  if (dot(N, V) < 0.0) N = -N;
  float sh = shadowAt(vS, 0.0025, 1.0);
  float ndl = max(dot(N, uLight), 0.0);
  vec3 H = normalize(uLight + V);
  vec3 steel = mix(vec3(0.16, 0.22, 0.32), vec3(0.3, 0.36, 0.46), vTint);
  vec3 ivory = mix(vec3(0.6, 0.58, 0.55), vec3(0.7, 0.66, 0.6), vTint);
  vec3 albedo = mix(steel, ivory, vSettle);
  vec3 fill = mix(vec3(0.006, 0.007, 0.01), uSky, N.y * 0.5 + 0.5);
  vec3 col = albedo * (uKey * ndl * sh + fill);
  col += uKey * pow(max(dot(N, H), 0.0), 48.0) * sh * mix(0.25, 0.6, vSettle);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += vec3(0.12, 0.38, 0.95) * rim * 0.35;
  // the weld: arriving crew glows; a slow wave runs up a finished structure
  float wave = uHold * exp(-pow((vK - fract(uT * 0.22)) * 14.0, 2.0)) * vSettle;
  col += vec3(0.3, 0.62, 1.3) * (vGlow * 1.6 + wave * 0.9);
  fragColor = vec4(present(fogged(col, vW)), 1.0);
}
`

export const groundVertex = /* glsl */ `#version 300 es
precision highp float;
in vec3 position;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 uShadowVP;
out vec3 vW;
out vec4 vS;
void main() {
  vW = position;
  vS = uShadowVP * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`

export const groundFragment = /* glsl */ `#version 300 es
precision highp float;
${shadowLookup}
${lightGlsl}
in vec3 vW;
in vec4 vS;
out vec4 fragColor;
void main() {
  float sh = shadowAt(vS, 0.004, 2.0);
  float r = length(vW.xz);
  float pool = exp(-r * r * 0.05);
  vec3 albedo = vec3(0.03, 0.036, 0.048);
  vec3 col = albedo * (uKey * uLight.y * sh * pool + uSky * 0.5);
  col += vec3(0.12, 0.38, 0.95) * 0.006 * exp(-r * r * 0.25);
  fragColor = vec4(present(fogged(col, vW)), 1.0);
}
`

export const skyVertex = /* glsl */ `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.9999, 1.0); }
`

export const skyFragment = /* glsl */ `#version 300 es
precision highp float;
${lightGlsl}
uniform float uHorizonY;
in vec2 vUv;
out vec4 fragColor;
void main() {
  float y = vUv.y * 2.0 - 1.0;
  float up = smoothstep(uHorizonY, uHorizonY + 1.2, y);
  vec3 col = mix(uHorizon, uZenith, up);
  fragColor = vec4(present(col), 1.0);
}
`
