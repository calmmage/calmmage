// The CAD carcass: anti-aliased glowing outlines of every box edge (analytic pixel width, no derivatives),
// dashed hidden lines, faint floor lines, and the blueprint ground with column symbols and the sweep ring.
// Needs: uPix (radians per rendered pixel), pillar(), SW_SPEED, uSwA, uSwB.

export const carcassGlsl = `
const vec3 WIRE = vec3(1.0, 0.9, 0.76);

// Pixel size of a world step along each local axis, seen at distance t.
vec3 axisPx(float t, vec3 rdl) {
  return (t * uPix) / sqrt(max(1.0 - rdl * rdl, 0.04));
}

float lineAA(float px) { return 1.0 - smoothstep(0.3, 1.3, px); }
float lineGlow(float px) { return lineAA(px) + 0.14 * exp(-px * 0.7); }

// Outline glow at a surface point p (local, box [-hw,hw]x[0,h]x[-hw,hw]) on the face with normal n.
// hidden = 1: the far side, drawn dashed and dimmer like hidden lines on a drawing.
float boxLines(vec3 p, vec3 n, float hw, float h, float t, vec3 rdl, float hidden) {
  vec3 w = axisPx(t, rdl);
  vec3 d = vec3(hw, h * 0.5, hw) - abs(p - vec3(0.0, h * 0.5, 0.0));
  vec3 dp = d / w + abs(n) * 1e5;
  float m = min(min(dp.x, dp.y), dp.z);
  float g = lineGlow(m);
  // floor lines on the side faces: thin construction lines every 0.45
  if (abs(n.y) < 0.5 && hidden < 0.5) {
    float fy = abs(fract(p.y / 0.6 + 0.5) - 0.5) * 0.6;
    g += 0.12 * lineAA(fy / w.y) * step(0.2, p.y) * step(p.y, h - 0.1);
  }
  if (hidden > 0.5) {
    vec3 k = dp.x < dp.y && dp.x < dp.z ? vec3(1.0, 0.0, 0.0) : (dp.y < dp.z ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0));
    vec3 along = max(vec3(1.0) - abs(n) - k, 0.0);
    float u = dot(p, along);
    g *= 0.3 * step(0.45, fract(u * 6.0));
  }
  return g;
}

vec2 rotL(vec2 v, float cs, float sn) { return vec2(cs * v.x + sn * v.y, -sn * v.x + cs * v.y); }
vec2 rotW(vec2 v, float cs, float sn) { return vec2(cs * v.x - sn * v.y, sn * v.x + cs * v.y); }

float ringPx(vec2 q, vec4 s, float pw) {
  if (s.w <= 0.0) return 1e5;
  return abs(length(q - s.xy) - s.z * SW_SPEED) / pw;
}

// Ground: soft blue grid everywhere; inside the carcass a crisp blueprint (thin lines, column symbols, ticks).
vec3 ground(vec3 gp, float tg, vec3 rd) {
  vec2 g = abs(fract(gp.xz) - 0.5);
  float soft = smoothstep(0.47, 0.5, max(g.x, g.y));
  vec3 col = vec3(0.01, 0.015, 0.03) + vec3(0.1, 0.4, 0.6) * soft * 0.25;
  vec2 w = axisPx(tg, rd).xz;
  float pw = tg * uPix / max(abs(rd.y), 0.08);

  vec2 cell = floor(gp.xz);
  vec4 geo; vec3 st;
  pillar(cell, uTime, geo, st);
  float lod = clamp(0.5 / (tg * uPix * 9.0), 0.0, 1.0);
  if (st.y > 0.01) {
    vec2 dp = (0.5 - g) / w;
    float grid = lineAA(min(dp.x, dp.y)) * 0.35;
    vec2 cn = (0.5 - g);
    float tick = lineAA(min(dp.x, dp.y)) * step(max(cn.x, cn.y), 0.1) * 1.6;
    float cs = cos(geo.w), sn = sin(geo.w);
    vec2 l = rotL(gp.xz - (cell + 0.5 + geo.xy), cs, sn);
    vec2 a = abs(l);
    float inside = step(max(a.x, a.y), geo.z);
    float outline = lineAA(abs(max(a.x, a.y) - geo.z) / max(w.x, w.y)) * 0.6;
    float cross = lineAA(abs(a.x - a.y) * 0.7071 / max(w.x, w.y)) * inside * 0.35;
    // dimension line along every 6th row: a dashed line with end ticks, like a drawing
    float rowd = abs(gp.z - (floor(gp.z / 6.0) * 6.0 + 0.5)) / w.y;
    float dim = lineAA(rowd) * step(0.5, fract(gp.x * 2.0)) * 0.3;
    float bp = (grid + tick + outline + cross + dim) * lod + (1.0 - lod) * 0.06;
    col = mix(col, vec3(0.012, 0.018, 0.035), st.y * 0.7) + WIRE * bp * st.y * 0.75;
  }
  float rp = min(ringPx(gp.xz, uSwA, pw), ringPx(gp.xz, uSwB, pw));
  col += WIRE * (lineAA(rp * 0.6) * 1.4 + 0.5 * exp(-rp * 0.06)) * vec3(1.0, 0.95, 0.9);
  return col;
}
`
