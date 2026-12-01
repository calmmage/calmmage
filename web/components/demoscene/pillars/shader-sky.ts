// Night sky for the pillar field: three star layers with soft halos, a few bright twinkling stars
// with faint diffraction spikes, and a milky band of dust and crowded faint stars.
// Needs: hash21, uTime, uPix (radians per rendered pixel).

export const skyGlsl = `
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= 0.5; }
  return s;
}

vec3 skyBase(vec3 rd) {
  float y = max(rd.y, 0.0);
  vec3 col = mix(vec3(0.05, 0.075, 0.15), vec3(0.006, 0.01, 0.03), pow(y, 0.4));
  return col + vec3(0.10, 0.20, 0.35) * exp(-abs(rd.y) * 10.0) * 0.55;
}

// The milky band: a tilted great circle. Returns band weight 0..1 (before dust lanes).
float bandWeight(vec3 rd) {
  vec3 n = normalize(vec3(0.62, 0.55, -0.56));
  float d = dot(rd, n);
  return exp(-d * d * 16.0);
}

// One star layer on an (azimuth, elevation) grid of cells; one star at most per cell, kept inside it.
// dens: cells per radian, prob: share of cells with a star, size: core radius in pixels.
vec3 stars(vec2 ae, float dens, float prob, float size, float halo, float gain, float boost) {
  vec2 sp = ae * dens;
  vec2 id = floor(sp);
  float h = hash21(id + dens);
  if (h > prob * boost) return vec3(0.0);
  vec2 jit = (vec2(hash21(id + 3.1), hash21(id + 7.7)) - 0.5) * 0.36;
  vec2 f = (fract(sp) - 0.5 - jit);
  f.x *= cos(ae.y);
  float pixCells = uPix * dens;              // one rendered pixel in cell units
  float d = length(f) / pixCells;            // distance in pixels
  float m = hash21(id + 1.3);                // magnitude
  float r = size * (0.55 + 0.9 * m * m);
  float tw = 1.0 + 0.35 * sin(uTime * (0.7 + h * 2.3) + m * 31.0) * step(0.6, m);
  float core = exp(-d * d / (r * r));
  float glow = halo * r * r / (d * d + r * r * 4.0);
  glow *= 1.0 - smoothstep(0.18, 0.3, length(f));   // halo stays inside the cell: no seams
  float c = hash21(id + 5.9);
  vec3 tint = c < 0.3 ? vec3(1.0, 0.82, 0.62) : (c < 0.75 ? vec3(0.82, 0.9, 1.0) : vec3(0.62, 0.76, 1.0));
  return tint * (core + glow) * gain * (0.35 + 0.65 * m) * tw;
}

// Bright stars: few, big soft halos, gentle twinkle, thin cross spikes on the brightest.
vec3 brightStars(vec2 ae) {
  float dens = 13.0;
  vec2 sp = ae * dens;
  vec2 id = floor(sp);
  float h = hash21(id + 91.0);
  if (h > 0.13) return vec3(0.0);
  vec2 jit = (vec2(hash21(id + 13.1), hash21(id + 17.7)) - 0.5) * 0.3;
  vec2 f = fract(sp) - 0.5 - jit;
  f.x *= cos(ae.y);
  vec2 q = f / (uPix * dens);                 // pixels
  float d = length(q);
  float m = hash21(id + 21.3);
  float r = 1.2 + 1.5 * m;
  float tw = 0.8 + 0.2 * sin(uTime * (0.9 + m * 1.7) + h * 50.0) + 0.06 * sin(uTime * 4.3 + m * 9.0);
  float core = exp(-d * d / (r * r));
  float halo = 1.6 * r * r / (d * d + r * r * 3.0) * (1.0 - smoothstep(0.2, 0.36, length(f)));
  float wide = 0.42 * exp(-d / (8.0 + 11.0 * m)) * (1.0 - smoothstep(0.24, 0.38, length(f)));
  float spike = 0.0;
  if (m > 0.62) {
    vec2 a = abs(q);
    spike = (exp(-a.y * 1.6) * exp(-a.x / (14.0 + 18.0 * m)) + exp(-a.x * 1.6) * exp(-a.y / (14.0 + 18.0 * m)));
    spike *= 0.55 * (1.0 - smoothstep(0.2, 0.36, length(f)));
  }
  float c = hash21(id + 25.9);
  vec3 tint = c < 0.35 ? vec3(1.0, 0.8, 0.58) : (c < 0.7 ? vec3(0.86, 0.92, 1.0) : vec3(0.6, 0.75, 1.0));
  return tint * (core * 2.4 + halo + wide + spike) * (0.45 + 0.75 * m) * tw * (1.0 - 0.8 * gCalm);
}

vec3 sky(vec3 rd) {
  vec3 col = skyBase(rd);
  float el = asin(clamp(rd.y, -1.0, 1.0));
  vec2 ae = vec2(atan(rd.z, rd.x), el);
  float fade = smoothstep(0.0, 0.1, rd.y);
  if (fade <= 0.0) return col;
  float bw = bandWeight(rd);
  float dust = fbm(ae * vec2(6.0, 9.0) + 3.0);
  float lanes = smoothstep(0.35, 0.75, fbm(ae * vec2(11.0, 16.0) - 5.0));
  float band = bw * (0.35 + 0.65 * dust) * (1.0 - 0.6 * lanes * bw);
  col += (vec3(0.1, 0.115, 0.2) * band + vec3(0.07, 0.05, 0.06) * band * band * dust) * fade;
  vec3 s = stars(ae, 150.0, 0.09, 0.75, 0.0, 0.45, 1.0 + 3.0 * bw)
         + stars(ae, 52.0, 0.16, 1.05, 0.6, 0.9 - 0.4 * gCalm, 1.0 + bw)
         + brightStars(ae);
  return col + s * fade;
}
`
