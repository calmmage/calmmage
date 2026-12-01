// The choreography: every pillar's footprint, turn, height and carcass state as a pure function of
// (cell, time, pointer, sweeps). Every footprint stays inside its own cell, so the grid traversal stays exact.

export const fieldGlsl = `
const float PI = 3.14159265;
const float SW_SPEED = 4.6;   // cells per second
const float SW_W = 22.0;      // band of carcass behind the front, cells

float wave(vec2 c, float t) {
  float a = sin(c.x * 0.31 + t * 0.8) + sin(c.y * 0.23 - t * 0.6) + sin((c.x + c.y) * 0.17 + t * 0.45);
  return a / 6.0 + 0.5;
}

// A ring of light that leaves a point ahead of the camera every 9 s and runs through the field.
float pulse(vec2 c, float t) {
  float k = floor(t / 9.0);
  vec2 o = vec2(sin(k * 12.9) * 6.0, (k * 9.0 + 9.0) * 1.1 + 14.0);
  float r = length(c + 0.5 - o) - fract(t / 9.0) * 34.0;
  return exp(-r * r * 0.35) * (1.0 - fract(t / 9.0));
}

float baseHeight(vec2 c, float t) {
  float a = smoothstep(0.3, 1.0, wave(c, t));
  return 0.1 + 3.0 * a * a;
}

// Program clock: four acts of 9 s, offset by depth so that near and far districts play different acts.
// Returns the envelope of act k (0..3) for this cell.
float act(vec2 c, float t, float k) {
  float tau = t * 0.72 - c.y * 0.18 + c.x * 0.05;
  float ph = fract(tau / 36.0) * 4.0 - k;
  ph = ph > 2.0 ? ph - 4.0 : (ph < -2.0 ? ph + 4.0 : ph);
  return smoothstep(-0.25, 0.15, ph) * (1.0 - smoothstep(0.85, 1.25, ph));
}

// x: cells behind the front of one sweep. Out: .x carcass (wire) amount, .y share of the pillar still solid.
vec2 sweepOne(vec2 p, vec4 s, float jit) {
  if (s.w <= 0.0) return vec2(0.0, 1.0);
  float x = s.z * SW_SPEED - length(p - s.xy) + jit;
  float wire = smoothstep(0.0, 1.0, x) * (1.0 - smoothstep(SW_W - 0.8, SW_W, x));
  float solid = 1.0 - smoothstep(0.0, 2.6, x) + smoothstep(SW_W - 5.0, SW_W - 0.6, x);
  return vec2(wire * s.w, mix(1.0, clamp(solid, 0.0, 1.0), s.w));
}

// geo: xy footprint centre offset from the cell centre, z half width, w yaw.
// st: x full height, y carcass amount, z solid height.
void pillar(vec2 c, float t, out vec4 geo, out vec3 st) {
  vec2 p = c + 0.5;
  float hsh = hash21(c);
  float h = baseHeight(c, t) + 1.8 * pulse(c, t);
  float r = length(p - uPtr);
  h += uPtrAmp * 1.3 * exp(-r * 0.16) * max(0.0, sin(r * 0.85 - t * 5.0));

  // act 0, gears: a diagonal front gives each pillar a quarter turn; neighbours turn opposite ways.
  float chk = mod(c.x + c.y, 2.0) * 2.0 - 1.0;
  // a turn plays in full or not at all: decided by the act at the moment the turn starts (no pops).
  float lag = (c.x * 0.6 + c.y) * 0.07;
  float gp = t / 4.5 - lag;
  float e0 = act(c, (floor(gp) + lag) * 4.5, 0.0);
  float ang = chk * smoothstep(0.0, 0.3, fract(gp)) * PI * 0.5 * step(0.5, e0);

  // act 1, huddle: each 2x2 block pulls together into one building of one height, then parts.
  vec2 off = vec2(0.0);
  float e1 = act(c, t, 1.0);
  if (e1 > 0.001) {
    float hud = e1 * smoothstep(0.25, 0.75, sin(t * 0.5 + (c.x - c.y) * 0.05) * 0.5 + 0.5);
    vec2 blk = floor(c * 0.5) * 2.0 + 0.5;
    float hb = baseHeight(blk, t) + 0.15;
    off = (1.0 - 2.0 * mod(c, 2.0)) * 0.16 * hud;
    h = mix(h, hb, hud);
  }

  // act 2, marching rows: rows slide half a cell sideways one after another, alternate rows opposite.
  float e2 = act(c, t, 2.0);
  if (e2 > 0.001) {
    float f = fract(t / 6.0 - c.y * 0.06);
    float m = smoothstep(0.0, 0.18, f) - smoothstep(0.5, 0.68, f);
    float row = mod(c.y, 2.0) * 2.0 - 1.0;
    off.x += row * 0.15 * m * e2;
    h += 0.5 * m * e2 * (0.5 + 0.5 * row);
  }

  // act 3, twisting districts: inside each 14x14 district heights wind into a turning spiral.
  float e3 = act(c, t, 3.0);
  if (e3 > 0.001) {
    vec2 dc = floor(c / 14.0) * 14.0 + 7.0;
    vec2 v = p - dc;
    float rr = length(v);
    float inside = 1.0 - smoothstep(4.0, 7.0, rr);
    float sp = sin(atan(v.y, v.x) * 2.0 - t * 0.9 + rr * 0.55);
    h = mix(h, 0.35 + 1.6 * (sp * 0.5 + 0.5) * (1.0 - rr / 9.0), e3 * inside);
    ang += e3 * inside * (0.6 * sin(t * 0.7 - rr * 0.45));
  }

  // Sweeps: the carcass front (auto clock + click).
  float jit = (hsh - 0.5) * 1.6;
  vec2 sa = sweepOne(p, uSwA, jit);
  vec2 sb = sweepOne(p, uSwB, jit);
  float wire = max(sa.x, sb.x);
  float solid = min(sa.y, sb.y);

  // the field ducks under the camera: no wall of tops right in front of the lens
  // (a tall screen sees closer ground, so it gets a wider, lower clearance)
  float tall = step(uRes.x, uRes.y);
  float near = smoothstep(4.0, 16.0 + 8.0 * tall, length(p - uRo.xz));
  h = clamp(min(h, mix(uRo.y - 1.8 - 0.6 * tall, HMAX, near)), 0.06, HMAX - 0.01);
  float cs = abs(cos(ang)), sn = abs(sin(ang));
  float hw = min(HALF, (0.47 - max(abs(off.x), abs(off.y))) / (cs + sn));
  geo = vec4(off, hw, ang);
  st = vec3(h, wire, h * solid);
}
`
