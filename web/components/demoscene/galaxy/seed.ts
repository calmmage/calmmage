// Static per-particle orbit data, generated once on the CPU with a seeded generator (same galaxy every load).
// Density-wave model: every particle rides an ellipse whose tilt grows with its size, so the ellipses crowd
// into two spiral arms that persist while each particle keeps orbiting at its own (differential) speed.

export const R = 10 // galaxy radius, world units
export const TWIST = 4.1 // radians of ellipse tilt from centre to rim

/** p0: a (semi-major), b/a, start phase, height · p1: rgb (pre-scaled by luminosity), size · p2: arm gate, lane offset, arm sharpness, old-sphere flag */
export type Population = {count: number; p0: Float32Array; p1: Float32Array; p2: Float32Array}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Ellipse b/a by radius: round core, a bar-like squeeze at ~0.2 R, gently rounder towards the rim. */
export function ratioAt(a: number): number {
  const x = a / R
  const e = x < 0.18 ? 0.4 * (x / 0.18) : 0.4 * (1 - 0.45 * Math.min(1, (x - 0.18) / 0.82))
  return 1 - e
}

/** Blackbody colour, Tanner Helland's fit, 0..1 per channel. */
export function kelvin(k: number): [number, number, number] {
  const t = k / 100
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332)
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755)
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04
  const c = (v: number) => Math.min(1, Math.max(0, v / 255))
  return [c(r), c(g), c(b)]
}

const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2831853 * r())

function alloc(count: number): Population {
  return {count, p0: new Float32Array(count * 4), p1: new Float32Array(count * 4), p2: new Float32Array(count * 4)}
}

function put(pop: Population, i: number, p0: number[], p1: number[], p2: number[]) {
  pop.p0.set(p0, i * 4)
  pop.p1.set(p1, i * 4)
  pop.p2.set(p2, i * 4)
}

/** Stars: a warm bulge, an old yellow disc, young blue stars that only shine while they cross an arm. */
export function makeStars(count: number, gain = 1): Population {
  const pop = alloc(count)
  const r = rng(7)
  const oldShare = 6000 / count // the old site's sphere: ~6k blue points visible before the unfold
  for (let i = 0; i < count; i++) {
    const kind = r()
    const lumU = r()
    let a: number, h: number, temp: number, gate: number, lum: number
    if (kind < 0.22) {
      // bulge: compact, thick, warm
      do a = -Math.log(1 - r()) * 0.1 * R
      while (a > 0.6 * R)
      h = gauss(r) * (0.55 + 0.25 * (1 - a / R)) * Math.max(0.35, 1.2 - a / (0.4 * R)) * 1.1
      temp = 3200 + r() * 1900
      gate = 0.05
      lum = 0.22 + 2 * Math.pow(lumU, 12)
    } else {
      do a = 0.05 * R + -Math.log(1 - r()) * 0.3 * R
      while (a > R * 1.08 * (0.75 + 0.25 * r()))
      const young = kind > 0.66
      h = gauss(r) * (young ? 0.06 : 0.16) * (1 + a / R)
      temp = young ? 9000 + Math.pow(r(), 0.6) * 16000 : 4200 + r() * 3200
      gate = young ? 1 : 0.22
      lum = young ? 0.55 + 4 * Math.pow(lumU, 7) : 0.3 + 1.6 * Math.pow(lumU, 14)
    }
    const [cr, cg0, cb0] = kelvin(temp)
    const cg = gate < 0.1 ? cg0 * 0.9 : cg0 // bulge a touch more orange so it stays warm after tone mapping
    const cb = gate < 0.1 ? cb0 * 0.72 : cb0
    const size = (0.028 + 0.035 * Math.sqrt(lum)) * (0.8 + 0.4 * r())
    const k = lum * (gate < 0.1 ? 0.075 : gate > 0.5 ? 0.3 : 0.12) * gain
    const sharp = gate > 0.5 ? 7 : 2
    put(pop, i, [Math.max(0.05, a), ratioAt(a), r() * 6.2831853, h], [cr * k, cg * k, cb * k, size], [gate, 0, sharp, r() < oldShare ? 1 : 0])
  }
  return pop
}

/** Dust: dark, soft, gathered in thin lanes along the inner edge of the arms. */
export function makeDust(count: number): Population {
  const pop = alloc(count)
  const r = rng(11)
  for (let i = 0; i < count; i++) {
    const a = 0.08 * R + Math.pow(r(), 1.5) * 0.84 * R
    const h = gauss(r) * 0.05 * (1 + a / R)
    const tint = 0.75 + 0.25 * r()
    // lanes: thin, wiggling with radius, broken into clumps; a fifth of the grains form feathery spurs
    const spur = r() < 0.2
    const lane = -0.26 + 0.09 * Math.sin(a * 1.7 + 1) + 0.05 * Math.sin(a * 4.3)
    const off = spur ? lane - 0.15 - r() * 0.6 : lane + gauss(r) * 0.025
    const clump = Math.max(0, Math.sin(a * 5.3) + Math.sin(a * 2.1 + 2) * 0.8 + 0.55) / 2.35
    const thick = (spur ? 0.45 : 1) * (0.25 + 0.75 * clump) * (0.5 + 0.5 * r()) * (1.15 - a / R)
    put(pop, i, [a, ratioAt(a), r() * 6.2831853, h], [0.016 * tint, 0.01 * tint, 0.007 * tint, (0.07 + 0.14 * r()) * (1 + a / R)], [thick, off, spur ? 14 : 34, 0])
  }
  return pop
}

/** Glow: pink star-forming knots on the arms plus broad faint disc light (the unresolved billions). */
export function makeGlow(count: number): Population {
  const pop = alloc(count)
  const r = rng(23)
  for (let i = 0; i < count; i++) {
    const knot = r() < 0.25
    let a = 0.16 * R + Math.pow(r(), 0.9) * 0.8 * R
    if (!knot) do a = -Math.log(1 - r()) * 0.28 * R + 0.02 * R
    while (a > R)
    const h = gauss(r) * (knot ? 0.05 : 0.22) * (1 + a / R)
    const x = a / R
    let c: [number, number, number]
    if (knot) c = r() < 0.75 ? [1.0, 0.34, 0.52] : [0.45, 0.62, 1.0]
    else c = [1.0 - 0.6 * x, 0.66 - 0.12 * x, 0.36 + 0.6 * x]
    const k = knot ? 0.2 : 0.009 * (0.5 + x)
    const size = knot ? 0.1 + 0.22 * Math.pow(r(), 2) : 0.7 + 0.9 * r() * (0.6 + x)
    put(pop, i, [a, ratioAt(a), r() * 6.2831853, h], [c[0] * k, c[1] * k, c[2] * k, size], [knot ? 1 : 0.45, 0.1, knot ? 12 : 2, 0])
  }
  return pop
}

/** Far field stars on a big shell: positions and colours, no simulation. */
export function makeField(count: number): {pos: Float32Array; col: Float32Array} {
  const r = rng(31)
  const pos = new Float32Array(count * 4)
  const col = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const z = r() * 2 - 1
    const t = r() * 6.2831853
    const s = Math.sqrt(1 - z * z)
    const d = 70 + r() * 40
    const [cr, cg, cb] = kelvin(5000 + r() * 9000)
    const k = 0.12 + 0.6 * Math.pow(r(), 8)
    pos.set([Math.cos(t) * s * d, z * d, Math.sin(t) * s * d, 0.09 + 0.12 * r()], i * 4)
    col.set([cr * k, cg * k, cb * k, 1], i * 4)
  }
  return {pos, col}
}
