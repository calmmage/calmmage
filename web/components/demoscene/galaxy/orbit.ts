// The analytic part, shared by the compute pass (to know where a particle is) and the vertex stage (to draw it):
// density-wave orbit at time T, the intro unfold from the old blue sphere, and the arm-gated colour.
// Inputs are plain nodes, so the same graph works on storage elements (compute) and on attributes (vertex).
import {clamp, cos, float, hash, length, max, min, mix, normalize, pow, select, sin, smoothstep, sqrt, vec3, vec4} from "three/tsl"
import {R} from "./seed"
import type {Uniforms} from "./sim"

type N = any // eslint-disable-line @typescript-eslint/no-explicit-any

const OLD_BLUE = vec3(0.376, 0.647, 0.98) // #60a5fa, the old site's star colour

/** A = p0 (a, b/a, phase, height), fi = float particle index → base position, unfold progress e, ellipse phase E. */
export function orbitAt(A: N, fi: N, U: Uniforms): {base: N; e: N; E: N} {
  const a: N = A.x
  const T: N = U.time
  // ellipse (a, a·ratio) tilted by twist·a; phase advances with differential rotation (fast core, slow rim)
  const omega = U.omega.div(sqrt(a.mul(a).add(U.rc2)))
  const E = A.z.add(omega.mul(T))
  const ex: N = cos(E).mul(a)
  const ey: N = sin(E).mul(a).mul(A.y)
  const th = a.mul(U.twist).add(T.mul(U.pattern)) // the spiral pattern itself turns, slower than its stars
  const ct = cos(th)
  const st = sin(th)
  const yH: N = A.w.mul(sin(E.mul(2).add(A.z.mul(3.0))).mul(0.3).add(0.75))
  const orbit: N = vec3(ex.mul(ct).sub(ey.mul(st)), yH, ex.mul(st).add(ey.mul(ct)))

  // intro: a uniform ball rotating like the old background flattens and swirls into the disc, core first
  const dir = normalize(vec3(hash(fi), hash(fi.add(7919.0)), hash(fi.add(15731.0))).mul(2).sub(1).add(vec3(0, 0.0001, 0)))
  const sph: N = dir.mul(pow(hash(fi.add(3571.0)), float(1 / 3)).mul(R * 0.62))
  const rx = T.mul(-0.1)
  const ry = T.mul(-0.066)
  const s1 = vec3(sph.x, sph.y.mul(cos(rx)).sub(sph.z.mul(sin(rx))), sph.y.mul(sin(rx)).add(sph.z.mul(cos(rx))))
  const s2 = vec3(s1.x.mul(cos(ry)).add(s1.z.mul(sin(ry))), s1.y, s1.z.mul(cos(ry)).sub(s1.x.mul(sin(ry))))
  const e = smoothstep(0, 1, clamp(T.sub(U.introAt).sub(a.div(R).mul(2.6)).div(3.4), 0, 1))
  const m = mix(s2, orbit, e)
  const sw = pow(e.oneMinus(), 2).mul(2.4)
  const base = vec3(m.x.mul(cos(sw)).add(m.z.mul(sin(sw))), m.y, m.z.mul(cos(sw)).sub(m.x.mul(sin(sw))))
  return {base, e, E}
}

export type Kind = "light" | "dust"

/** C = p1 (rgb, size), G = p2 (gate, lane offset, sharpness, old flag), v = velocity xyz + ring in w → rgba. */
export function shadeAt(C: N, G: N, E: N, e: N, V: N, kind: Kind): N {
  // young stars, knots and dust live only while crossing an arm (cos² of the ellipse phase)
  const ca = cos(E.sub(G.y))
  const arm = pow(ca.mul(ca), G.z)
  if (kind === "dust") return vec4(C.xyz, pow(e, 4).mul(arm).mul(G.x))
  const final = C.xyz.mul(mix(float(1), arm, G.x))
  // the old background's blue: the original points glow it, newcomers arrive in it and warm into their own colour
  const blue = OLD_BLUE.mul(select(G.w.greaterThan(0.5), float(2.2), length(C.xyz).mul(0.9)))
  const rgb = mix(blue, final, smoothstep(0.3, 1, e))
  // fast or shock-hit particles shift to hot blue-white
  const heat = min(length(V.xyz).mul(0.035).add(V.w.mul(0.14)), 0.8)
  const hot = vec3(0.35, 0.5, 0.9).mul(heat).mul(length(C.xyz).add(0.08))
  return vec4(rgb.add(hot), max(G.w, e))
}
