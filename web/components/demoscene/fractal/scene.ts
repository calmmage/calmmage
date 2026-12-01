// GLSL: the distance field, shared by the raymarch and the packet sprites. An infinite inversion fractal
// (periodic fold + sphere inversion, the Kleinian family Hartverdrahtet flew through) made of membranes,
// a tunnel carved along the camera path, packet tracks etched in the membranes, the brightness wave
// and the pulse fronts.
export const sceneSource = /* glsl */ `
#define TRACK 0.2  // spacing of the tracks in folded space
#define GAP 0.5     // spacing of packets along a track
uniform float uTime;
uniform vec4 uPulse[3];   // xyz origin, w start time (seconds), far in the past = idle

#ifndef W
#define W 0.55      // world → fractal space
#endif
#ifndef KINV
#define KINV 1.18   // inversion radius² (shape of the halls)
#endif
#ifndef KVAR
#define KVAR 0.12
#endif
#ifndef TH
#define TH 0.0       // sheet thickness in folded space: any offset varies per fold cell → facets
#endif
#ifndef RMIN
#define RMIN 0.05   // caps the inversion: no runaway precision on the near floors
#endif
#define ZERO min(0, int(uTime))  // opaque zero: keeps loops rolled → fast shader compile

vec2 pathXY(float z) {
  return vec2(sin(z * 0.19) * 1.3 + sin(z * 0.071) * 0.9, 1.8 + cos(z * 0.15) * 0.5 + sin(z * 0.053) * 0.35);
}

float hash11(float n) { return fract(sin(n * 127.1) * 43758.5453); }

// globals filled by map()
vec3 gP;       // folded coordinates of the last point
float gInv;    // folded → world length factor
float gCell;   // fold-cell id

float map(vec3 wp) {
  vec3 p = wp * W;
  float s = 1.0;
  float cell = 0.0;
  // the halls slowly change shape along the flight (in space, not time: nothing wobbles)
  float kinv = KINV + KVAR * sin(wp.z * 0.045 + 1.0);
  for (int i = ZERO; i < ITER; i++) {
    vec3 c = floor(0.5 * p + 0.5);
    if (i < 2) cell += dot(c, vec3(1.0, 5.0, 23.0)) * float(i * 9 + 1);
    p = -1.0 + 2.0 * fract(0.5 * p + 0.5);
    float k = kinv / max(dot(p, p), RMIN);
    p *= k;
    s *= k;
  }
  gP = p;
  gInv = 1.0 / (s * W);
  gCell = cell;
  // membranes: the plane through every cell centre, inverted into floors, vaults and bead columns
  float d = (abs(p.y) - TH) * gInv * 0.3;
  // tunnel along the flight path, smooth-cut so its walls read as structure, not as a cylinder
  float tun = 0.62 - length(wp.xy - pathXY(wp.z));
  float h = clamp(0.5 - 0.5 * (tun - d) / 0.25, 0.0, 1.0);
  return mix(tun, d, h) + 0.25 * h * (1.0 - h);
}

// packets: trains of light riding tracks etched in every membrane. Evaluated in folded space, so ONE
// definition is replicated into thousands of movers; the inversion is conformal, so they stay round and
// shrink with the detail they sit on. x: distance to the nearest packet head, y: track line, z: live.
vec3 packets(vec3 p, float cell) {
  float row = floor(p.z / TRACK + 0.5);
  float rz = p.z - row * TRACK;
  float rh = hash11(row * 1.37 + cell);
  float dir = rh > 0.5 ? 1.0 : -1.0;
  float px = (p.x - uTime * (0.25 + 0.4 * rh) * dir) * dir + rh * 7.0;
  float bx = px - GAP * floor(px / GAP + 0.5);
  float ay = abs(p.y);
  // head plus a fading tail behind it (along -x in its own direction)
  float tail = bx < 0.0 ? bx * 0.35 : bx;
  float head = length(vec3(tail, ay, rz));
  return vec3(head, length(vec2(rz, ay)), step(0.45, rh));
}

// packets brighten when a coordinated wave sweeps the structure along its depth
float wave(vec3 p) {
  float w = sin(p.z * 0.9 - uTime * 2.1 + sin(p.x * 0.7) * 1.5);
  return 0.35 + 1.6 * pow(max(w, 0.0), 6.0);
}

// coordinated light: the pulse fronts (auto + cursor) as a shell of intensity at point p
float pulses(vec3 p) {
  float e = 0.0;
  for (int i = ZERO; i < 3; i++) {
    float age = uTime - uPulse[i].w;
    if (age < 0.0 || age > 9.0) continue;
    float r = age * 2.6;
    float l = length(p - uPulse[i].xyz);
    // a thin front racing outward, plus a short flash where it was born
    e += exp(-abs(l - r) * 3.2) * exp(-age * 0.42) * 1.3 + exp(-l * 1.6) * exp(-age * 2.5) * 2.5;
  }
  return e;
}
`
