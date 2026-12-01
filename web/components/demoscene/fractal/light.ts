// GLSL: the light toolkit. Normal, real soft shadow toward the key, ambient occlusion, the coordinated
// brightness wave and the packet light on a surface.
export const lightSource = /* glsl */ `
#ifndef SH_DIST
#define SH_DIST 2.5
#endif
#ifndef TRACE
#define TRACE 0.12
#endif
#ifndef ALB
#define ALB 0.35
#endif
#ifndef KDX
#define KDX 0.85
#endif
#ifndef KDY
#define KDY 0.3
#endif
#ifndef KDZ
#define KDZ -0.4
#endif
#define KD vec3(KDX, KDY, KDZ)
#ifndef KI
#define KI 4.0
#endif
#ifndef FI
#define FI 0.3
#endif
const vec3 KEY_DIR = normalize(KD);
const vec3 KEY = vec3(1.0, 0.78, 0.55) * KI;      // warm key
const vec3 FILL = vec3(0.16, 0.30, 0.62) * FI;   // cold sky
const vec3 RIM = vec3(1.0, 0.55, 0.28) * 0.9;      // warm rim
const vec3 PACKET = vec3(0.36, 0.64, 1.0);         // site blue
const vec3 HOT = vec3(0.85, 0.93, 1.0);
const vec3 FOG = vec3(0.010, 0.022, 0.045);

vec3 calcNormal(vec3 p, float e) {
  vec3 n = vec3(0.0);
  for (int i = ZERO; i < 4; i++) {
    vec3 s = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0);
    n += s * map(p + s * e);
  }
  return normalize(n);
}

float softShadow(vec3 ro, vec3 rd, float tmin) {
  float res = 1.0;
  float t = tmin;
  for (int i = ZERO; i < SH_STEPS; i++) {
    float h = map(ro + rd * t);
    res = min(res, 9.0 * h / t);
    t += clamp(h, 0.02, 0.35);
    if (res < 0.01 || t > SH_DIST) break;
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

float ambientOcc(vec3 p, vec3 n) {
  float occ = 0.0;
  float w = 1.0;
  for (int i = ZERO + 1; i <= 4; i++) {
    float h = 0.03 + 0.09 * float(i);
    occ += (h - map(p + n * h)) * w;
    w *= 0.7;
  }
  return clamp(1.0 - 3.0 * occ, 0.0, 1.0);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// packet light at the last map() point: x = emission (heads, tails, traces), y = light on the surface
vec2 packetLight(float footprint) {
  vec3 pk = packets(gP, gCell);
  float fp = footprint / gInv;                    // one pixel in folded units
  float lodH = smoothstep(0.25, 1.0, 0.06 / fp);  // heads fade out when smaller than a pixel
  float lodT = smoothstep(0.6, 1.6, 0.012 / fp);  // traces earlier
  float head = smoothstep(0.045, 0.008, pk.x) + 0.35 * exp(-pk.x * 40.0);
  float trace = smoothstep(0.012, 0.003, pk.y);
  return vec2(pk.z * (head * lodH + trace * lodT * TRACE), pk.z * exp(-pk.x * 40.0));
}
`
