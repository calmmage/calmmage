// The agents' brains, one texel each. Velocity pass: free flight in a divergence-free flow pulled by two
// roaming attractors (murmuration), or — when its call comes — steer to its slot and ride the conveyor.
// Position pass: integrate. Aux pass: slot normal, distance to slot and call order, for shading.
import {hashGlsl, noiseGlsl, octGlsl} from "./glsl-common"
import {shapesGlsl} from "./glsl-shapes"

export const simVertex = /* glsl */ `#version 300 es
in vec2 position;
in vec2 uv;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const header = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform vec2 uDim;
uniform float uNb;
uniform int uShape;
uniform float uT;
uniform float uDt;
uniform float uBuildT;
uniform float uRelT;
out vec4 fragColor;
#define STAGGER 5.0
${hashGlsl}
${shapesGlsl}
float agentIndex(ivec2 c) { return float(c.x) + float(c.y) * uDim.x; }
Slot liveSlot(float idx) {
  Slot s = slotOf(uShape, idx, uNb, uT);
  // the finished structure breathes: a slow wave runs up its call order
  s.p += s.n * 0.022 * sin(uT * 2.0 - s.k * 16.0);
  return s;
}
float callAt(float k, float h) { return k * STAGGER + h * 0.6; }
float releaseAt(float k, float h) { return (1.0 - k) * 1.1 + h * 0.7; }
`

export const velFragment = /* glsl */ `${header}
${noiseGlsl}
uniform vec3 uA1;
uniform vec3 uA2;
uniform vec3 uPred;
uniform float uPredAmp;

void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float idx = agentIndex(c);
  vec4 P = texelFetch(tPos, c, 0);
  vec4 V = texelFetch(tVel, c, 0);
  vec3 p = P.xyz;
  vec3 v = V.xyz;
  float e = V.w;
  float h1 = hash1(idx, 1.0), h2 = hash1(idx, 2.0), h3 = hash1(idx, 3.0);

  // free flight: shared flow field = implicit alignment; attractors = cohesion
  vec3 flow = flowField(p * 0.22 + vec3(0.0, uT * 0.03, uT * 0.02));
  flow /= length(flow) + 0.35; // raw bitangent noise can spike to ~10: keep only its direction
  vec3 A = h3 < 0.55 ? uA1 : uA2;
  // each bird keeps its own place on a thin sheet that turns and folds: the murmuration look
  float sa = uT * 0.23 + (h3 < 0.55 ? 0.0 : 2.0);
  vec3 sheet = vec3((h1 - 0.5) * 4.2, (hash1(idx, 4.0) - 0.5) * 0.3 + sin(h1 * 6.0 + uT * 0.5) * 0.5, (h2 - 0.5) * 2.6);
  vec3 off = rotX(sin(uT * 0.17 + sa) * 0.9) * rotY(sa) * sheet;
  vec3 goal = A + off;
  // the flock's places never fall inside the build site: it circles the crew instead of flying through
  float gr = length(goal.xz) + 1e-4;
  if (abs(goal.y) < 2.4) goal.xz *= max(1.0, 2.1 / gr);
  vec3 toA = goal - p;
  vec3 desired = flow * 1.6 + toA * 0.95;
  desired.y += smoothstep(-1.3, -2.0, p.y) * 2.5;
  float rxz = length(p.xz) + 1e-4;
  desired.xz += p.xz / rxz * smoothstep(1.6, 1.0, rxz) * smoothstep(2.4, 1.8, abs(p.y)) * 1.5;
  float rate = 2.2;

  bool builder = idx < uNb;
  float want = 0.0;
  if (builder) {
    Slot s = liveSlot(idx);
    float rel = releaseAt(s.k, h2);
    want = (uBuildT > callAt(s.k, h1) && uRelT < rel) ? 1.0 : 0.0;
    e = mix(e, want, 1.0 - exp(-uDt * (want > e ? 2.2 : 3.5)));
    if (e > 0.001) {
      vec3 toT = s.p - p;
      float dist = length(toT) + 1e-5;
      float sp = min(dist * 3.0, 4.5);
      vec3 seek = toT / dist * sp + s.v + flow * 1.2 * smoothstep(0.05, 1.5, dist);
      desired = mix(desired, seek, e);
      rate = mix(rate, 7.5, e);
    }
    float since = uRelT - rel;
    if (since > 0.0 && since < 1.5) desired += (s.n * 1.6 + flow * 0.8) * exp(-since * 2.2) * smoothstep(0.0, 0.1, since);
  } else {
    e = 0.0;
  }

  // the predator: everyone within reach scatters, builders included, then they repair the hole
  vec3 dP = p - uPred;
  float dp = length(dP) + 1e-3;
  float f = uPredAmp * exp(-dp * dp / 0.7);
  desired += dP / dp * f * 7.0;
  rate += f * 8.0;

  v += (desired - v) * (1.0 - exp(-uDt * rate));
  float spd = length(v);
  if (spd > 6.0) v *= 6.0 / spd;
  fragColor = vec4(v, e);
}
`

export const posFragment = /* glsl */ `${header}
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  vec4 P = texelFetch(tPos, c, 0);
  vec4 V = texelFetch(tVel, c, 0);
  fragColor = vec4(P.xyz + V.xyz * uDt, 1.0);
}
`

export const auxFragment = /* glsl */ `${header}
${octGlsl}
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float idx = agentIndex(c);
  vec4 P = texelFetch(tPos, c, 0);
  float e = texelFetch(tVel, c, 0).w;
  if (idx >= uNb || e < 0.02) {
    fragColor = vec4(0.0, 0.0, 9.0, -1.0);
    return;
  }
  Slot s = liveSlot(idx);
  fragColor = vec4(octEncode(s.n), length(s.p - P.xyz), s.k);
}
`
