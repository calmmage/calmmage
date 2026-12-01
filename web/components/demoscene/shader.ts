// "Pillar field": an endless grid of boxes rising in coordinated waves under the old star sky.
// Exact 2D grid traversal (DDA) + analytic ray-box hits: cheap per pixel, WebGL1-compatible.

export const vertexSource = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const fragmentSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uRo;
uniform vec3 uFwd;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec2 uPtr;     // ripple centre on the ground (cell coords)
uniform float uPtrAmp; // 0..1, fades after the pointer stops

const float HMAX = 3.6;
const float HALF = 0.34;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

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

float pillarHeight(vec2 c, float t) {
  float a = wave(c, t);
  float h = 0.1 + 3.0 * smoothstep(0.3, 1.0, a) * smoothstep(0.3, 1.0, a) + 1.8 * pulse(c, t);
  float r = length(c + 0.5 - uPtr);
  h += uPtrAmp * 1.3 * exp(-r * 0.16) * max(0.0, sin(r * 0.85 - t * 5.0));
  return min(h, HMAX - 0.01);
}

vec2 boxHit(vec3 ro, vec3 inv, vec3 bmin, vec3 bmax, out vec3 n) {
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tn = max(max(tmin.x, tmin.y), tmin.z);
  float tf = min(min(tmax.x, tmax.y), tmax.z);
  vec3 s = -sign(inv);
  n = tmin.x >= tn ? vec3(s.x, 0.0, 0.0) : (tmin.y >= tn ? vec3(0.0, s.y, 0.0) : vec3(0.0, 0.0, s.z));
  return vec2(tn, tf);
}

vec3 skyBase(vec3 rd) {
  float y = max(rd.y, 0.0);
  vec3 col = mix(vec3(0.05, 0.08, 0.16), vec3(0.008, 0.012, 0.035), pow(y, 0.45));
  return col + vec3(0.10, 0.20, 0.35) * exp(-abs(rd.y) * 10.0) * 0.55;
}

vec3 sky(vec3 rd) {
  vec3 col = skyBase(rd);
  vec2 sp = vec2(atan(rd.z, rd.x), asin(clamp(rd.y, -1.0, 1.0))) * 70.0;
  vec2 id = floor(sp);
  float h = hash21(id);
  if (h > 0.965) {
    vec2 f = fract(sp) - 0.5 - (vec2(hash21(id + 3.1), hash21(id + 7.7)) - 0.5) * 0.6;
    float tw = 0.6 + 0.4 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
    col += vec3(0.75, 0.85, 1.0) * smoothstep(0.09, 0.0, length(f)) * tw * smoothstep(0.0, 0.08, rd.y);
  }
  return col;
}

vec3 shade(vec3 p, vec3 n, vec3 rd, vec2 cell, float h, float dist) {
  float a = wave(cell, uTime);
  vec3 key = normalize(vec3(-0.5, 0.75, 0.35));
  vec3 base = vec3(0.045, 0.065, 0.12);
  vec3 col = base * (0.35 + 0.9 * max(dot(n, key), 0.0));
  if (n.y > 0.5) {
    float hot = clamp(h / 3.0, 0.0, 1.0);
    float pl = pulse(cell, uTime);
    vec3 glow = mix(vec3(0.05, 0.25, 0.55), vec3(0.35, 0.9, 1.0), hot);
    glow = mix(glow, vec3(1.0, 0.75, 0.45), pl);
    vec2 q = abs(fract(p.xz) - 0.5);
    float edge = smoothstep(HALF - 0.04, HALF, max(q.x, q.y));
    col += glow * (0.14 + 1.8 * hot * hot + 3.0 * pl) + glow * edge * (0.5 + 1.2 * hot);
  } else {
    float u = n.x != 0.0 ? p.z : p.x;
    vec2 w = vec2(floor(u * 4.0), floor(p.y * 5.0));
    vec2 f = vec2(fract(u * 4.0), fract(p.y * 5.0));
    float lit = step(0.86, hash21(cell * 7.0 + w + floor(uTime * 0.25 + hash21(cell) * 9.0)));
    float win = step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.7) * step(p.y, h - 0.12);
    vec3 warm = hash21(cell + w * 1.7) > 0.5 ? vec3(1.0, 0.62, 0.28) : vec3(0.45, 0.8, 1.0);
    col += warm * lit * win * 0.9;
    col += vec3(0.08, 0.35, 0.55) * smoothstep(h - 0.25, h, p.y) * 0.5;
    col += vec3(1.0, 0.6, 0.3) * pulse(cell, uTime) * smoothstep(0.0, h, p.y) * 0.9;
  }
  return col;
}

vec3 render(vec3 ro, vec3 rd) {
  vec3 inv = 1.0 / (rd + vec3(1e-5));
  float t = 0.0;
  if (ro.y > HMAX) {
    if (rd.y >= 0.0) return sky(rd);
    t = (ro.y - HMAX) / -rd.y;
  }
  float tGround = rd.y < 0.0 ? -ro.y / rd.y : 1e9;
  vec3 p = ro + rd * t;
  vec2 cell = floor(p.xz);
  vec2 stepDir = sign(rd.xz);
  vec2 delta = abs(inv.xz);
  vec2 side = (stepDir * (cell - p.xz) + stepDir * 0.5 + 0.5) * delta + t;
  for (int i = 0; i < 90; i++) {
    float h = pillarHeight(cell, uTime);
    vec3 n;
    vec2 hit = boxHit(ro, inv, vec3(cell.x + 0.5 - HALF, 0.0, cell.y + 0.5 - HALF),
                      vec3(cell.x + 0.5 + HALF, h, cell.y + 0.5 + HALF), n);
    if (hit.x < hit.y && hit.y > 0.0 && hit.x < tGround) {
      vec3 hp = ro + rd * hit.x;
      vec3 c = shade(hp, n, rd, cell, h, hit.x);
      return mix(skyBase(rd), c, exp(-hit.x * 0.055));
    }
    float tNext = min(side.x, side.y);
    if (tNext > tGround || tNext > 70.0) break;
    if (rd.y > 0.0 && ro.y + rd.y * tNext > HMAX) return sky(rd);
    if (side.x < side.y) { side.x += delta.x; cell.x += stepDir.x; }
    else { side.y += delta.y; cell.y += stepDir.y; }
  }
  if (tGround < 1e8) {
    vec3 gp = ro + rd * tGround;
    vec2 g = abs(fract(gp.xz) - 0.5);
    float line = smoothstep(0.47, 0.5, max(g.x, g.y));
    vec3 c = vec3(0.01, 0.015, 0.03) + vec3(0.1, 0.4, 0.6) * line * 0.25;
    return mix(skyBase(rd), c, exp(-tGround * 0.055));
  }
  return skyBase(rd);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 rd = normalize(uFwd * 1.6 + uRight * uv.x + uUp * uv.y);
  vec3 col = render(uRo, rd);
  col = 1.0 - exp(-col * 1.35);
  col = pow(col, vec3(0.92));
  gl_FragColor = vec4(col, 1.0);
}
`
