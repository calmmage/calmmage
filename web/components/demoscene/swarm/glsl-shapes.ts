// What the crew builds. Every builder i owns one slot on the structure: its position, surface normal,
// conveyor velocity (slots creep along the shape, so a finished structure still flows) and its call
// order k in 0..1 (when it is summoned: bottom-up for the tower and helix, along the cable for the knot,
// centre-out for the crystal). All analytic — no target texture.

export const shapesGlsl = /* glsl */ `
#define TAU 6.28318530718
struct Slot { vec3 p; vec3 n; vec3 v; float k; };

mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }

// Twisted, tapering tower: square rings, stacked and turned a little more on every floor;
// every 16th ring stands proud as a cornice.
Slot tower(float i, float nb, float t) {
  float per = 160.0;
  float rings = floor(nb / per);
  float r = floor(i / per);
  float b = fract(mod(i, per) / per + t * 0.015);
  float h = r / rings;
  float side = floor(b * 4.0);
  float f = fract(b * 4.0) * 2.0 - 1.0;
  float ca = side * 1.5707963;
  vec2 nrm = vec2(cos(ca), sin(ca));
  vec2 tng = vec2(-nrm.y, nrm.x);
  float w = 0.8 - 0.34 * h;
  float cornice = step(mod(r, 16.0), 1.5) * 0.035;
  vec2 q = nrm * (w + cornice) + tng * f * w;
  mat3 R = rotY(h * 2.2);
  Slot o;
  o.p = R * vec3(q.x, -1.75 + h * 3.5, q.y);
  o.n = normalize(R * vec3(nrm.x, 0.1, nrm.y));
  o.v = R * vec3(tng.x, 0.0, tng.y) * 0.015 * 8.0 * w;
  o.k = h;
  return o;
}

vec3 knotC(float u) {
  float r = cos(3.0 * u) + 2.2;
  return vec3(r * cos(2.0 * u), -sin(3.0 * u) * 1.1, r * sin(2.0 * u)) * 0.56;
}

// A (2,3) torus knot cable, extruded along its length.
Slot knot(float i, float nb, float t) {
  float M = 40.0;
  float L = floor(nb / M);
  float a = floor(i / M) / L;
  float b = mod(i, M) / M;
  float u = (a + t * 0.012) * TAU;
  vec3 c = knotC(u);
  vec3 T = normalize(knotC(u + 0.002) - c);
  vec3 n1 = normalize(cross(T, vec3(c.x, 0.0, c.z)));
  vec3 n2 = cross(T, n1);
  float v = b * TAU + a * 40.0;
  vec3 n = cos(v) * n1 + sin(v) * n2;
  mat3 R = rotX(0.5);
  Slot o;
  o.p = R * (c + n * 0.2);
  o.n = R * n;
  o.v = R * T * 0.012 * TAU * length(knotC(u + 0.01) - c) / 0.01;
  o.k = a;
  return o;
}

// Crystal lattice: a 3x3x3-cell cubic frame standing on its corner, grown from the centre outwards.
Slot crystal(float i, float nb, float t) {
  float ring = 5.0;
  float along = floor(nb / (48.0 * ring));
  float line = floor(i / (along * ring));
  float j = mod(i, along * ring);
  float a0 = floor(j / ring) / along;
  float a = fract(a0 + t * 0.03);
  float ang = mod(j, ring) / ring * TAU + a0 * 9.0;
  float axis = floor(line / 16.0);
  float rem = mod(line, 16.0);
  vec2 uv = (vec2(mod(rem, 4.0), floor(rem / 4.0)) / 3.0 - 0.5) * 2.0;
  float x = (a - 0.5) * 2.0;
  vec3 p; vec3 d; vec3 n1; vec3 n2;
  if (axis < 0.5) { p = vec3(x, uv); d = vec3(1, 0, 0); n1 = vec3(0, 1, 0); n2 = vec3(0, 0, 1); }
  else if (axis < 1.5) { p = vec3(uv.x, x, uv.y); d = vec3(0, 1, 0); n1 = vec3(1, 0, 0); n2 = vec3(0, 0, 1); }
  else { p = vec3(uv, x); d = vec3(0, 0, 1); n1 = vec3(1, 0, 0); n2 = vec3(0, 1, 0); }
  vec3 n = cos(ang) * n1 + sin(ang) * n2;
  // stand the cube on a vertex: (1,1,1) -> +y, then a slow spin
  mat3 R = rotY(t * 0.05) * rotX(-0.9553) * rotY(-0.7854);
  float s = 1.0;
  Slot o;
  o.p = R * (p * s + n * 0.04);
  o.n = R * n;
  o.v = R * d * 0.03 * 2.0 * s;
  o.k = clamp(length(p) / 1.732, 0.0, 1.0);
  return o;
}

vec3 helixC(float h, float strand, float t) {
  float ph = h * TAU * 1.6 + strand * 3.14159 + t * 0.22;
  return vec3(0.8 * cos(ph), -1.8 + h * 3.6, 0.8 * sin(ph));
}

// Double helix: two cables and the rungs between them, built from the ground up.
Slot helix(float i, float nb, float t) {
  float ns = floor(nb * 0.74);
  Slot o;
  if (i < ns) {
    float st = mod(i, 2.0);
    float j = floor(i / 2.0);
    float ring = 16.0;
    float along = floor(ns / (2.0 * ring));
    float h = floor(j / ring) / along;
    float ang = mod(j, ring) / ring * TAU + h * 30.0;
    vec3 c = helixC(h, st, t);
    vec3 T = normalize(helixC(h + 0.001, st, t) - c);
    vec3 n1 = normalize(vec3(c.x, 0.0, c.z));
    vec3 n2 = cross(T, n1);
    vec3 n = cos(ang) * n1 + sin(ang) * n2;
    o.p = c + n * 0.13;
    o.n = n;
    o.v = vec3(-c.z, 0.0, c.x) * 0.22 + T * 0.05;
    o.k = h;
  } else {
    float RN = 44.0;
    float j = i - ns;
    float per = floor((nb - ns) / RN);
    float r = floor(j / per);
    float q = mod(j, per) / per;
    float h = (r + 0.5) / RN;
    float across = fract(q * 6.0);
    float ang = floor(q * 6.0) / 6.0 * TAU;
    vec3 c0 = helixC(h, 0.0, t);
    vec3 c1 = helixC(h, 1.0, t);
    vec3 d = normalize(c1 - c0);
    vec3 n1 = vec3(0, 1, 0);
    vec3 n2 = normalize(cross(d, n1));
    vec3 n = cos(ang) * n1 + sin(ang) * n2;
    o.p = mix(c0, c1, 0.08 + across * 0.84) + n * 0.035;
    o.n = n;
    o.v = d * 0.15 + vec3(-o.p.z, 0.0, o.p.x) * 0.22;
    o.k = h;
  }
  return o;
}

Slot slotOf(int shape, float i, float nb, float t) {
  if (shape == 0) return tower(i, nb, t);
  if (shape == 1) return knot(i, nb, t);
  if (shape == 2) return crystal(i, nb, t);
  return helix(i, nb, t);
}
`
