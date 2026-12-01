// TSL compute: one pass per population per frame. The orbit is analytic in time (so ?t= frames are exact);
// the compute pass only integrates a spring-damped offset per particle that the cursor's gravity well and the
// click shockwave push around: pulled stars stream along their orbits, then settle back into the arms.
// Only two buffers are written, so the WebGL 2 fallback (transform feedback, ≤4 outputs) runs the same code.
import * as THREE from "three/webgpu"
import {Fn, If, dot, exp, float, instanceIndex, instancedArray, length, min, select, smoothstep, sqrt, uniform, vec3, vec4} from "three/tsl"
import {R, TWIST, type Population} from "./seed"
import {orbitAt} from "./orbit"

export type Uniforms = ReturnType<typeof makeUniforms>

export function makeUniforms() {
  return {
    time: uniform(0),
    dt: uniform(0),
    sim: uniform(0), // 0: pure analytic frame (offsets reset), 1: live simulation
    introAt: uniform(2.2), // when the sphere starts to unfold
    well: uniform(new THREE.Vector3(0, 0, 0)),
    wellAmp: uniform(0),
    burst: uniform(new THREE.Vector3(0, 0, 0)),
    burstAge: uniform(99),
    omega: uniform(1.15),
    rc2: uniform(1.4),
    twist: uniform(TWIST / R),
    pattern: uniform(0.045), // rad/s
    pxK: uniform(0.002), // world size of one render pixel at distance 1
  }
}

type Store = THREE.StorageBufferNode<"vec4">

export type Sim = {count: number; p0: Store; p1: Store; p2: Store; off: Store; vel: Store; compute: THREE.ComputeNode; dispose(): void}

export function makeSim(pop: Population, U: Uniforms): Sim {
  const p0 = instancedArray(pop.p0, "vec4")
  const p1 = instancedArray(pop.p1, "vec4")
  const p2 = instancedArray(pop.p2, "vec4")
  const off = instancedArray(pop.count, "vec4")
  const vel = instancedArray(pop.count, "vec4") // xyz velocity, w shockwave intensity (for colour)

  const update = Fn(() => {
    const i = instanceIndex
    const A = p0.element(i)
    const {base} = orbitAt(A, float(i), U)
    // deeper potential towards the centre: the core holds, the arms bend
    const k = exp(A.x.mul(-0.6)).mul(3.2).add(0.45)
    const o = off.element(i).xyz.toVar()
    const v = vel.element(i).xyz.toVar()
    const ring = float(0).toVar()
    If(U.sim.greaterThan(0.5), () => {
      const p = base.add(o)
      // gravity well: softened inverse square, capped so nothing slingshots off-screen
      const d = U.well.sub(p)
      const r2 = dot(d, d).add(0.45)
      const reach = smoothstep(2.2, 5.2, A.x) // bulge and bar are bound too deep to be pulled: only the arms bend
      const acc = d.mul(min(U.wellAmp.mul(14).mul(reach).div(r2.mul(sqrt(r2))), 30)).toVar()
      // shockwave: an expanding spherical front that kicks particles outward (and off the plane) as it passes
      const bd = p.sub(U.burst)
      const bl = length(bd).add(0.001)
      const gap = bl.sub(U.burstAge.mul(7.5))
      ring.assign(exp(gap.mul(gap).mul(-1.4)).mul(exp(U.burstAge.mul(-0.55))))
      acc.addAssign(bd.div(bl).mul(ring).mul(9).add(vec3(0, ring.mul(1.2).mul(select(p.y.greaterThan(0), 1, -1)), 0)))
      // spring back to the orbit, damped
      acc.subAssign(o.mul(k).add(v.mul(sqrt(k).mul(1.2))))
      v.addAssign(acc.mul(U.dt))
      o.addAssign(v.mul(U.dt))
      // keep every particle near its orbit: no star gets flung into the lens
      o.assign(o.mul(min(float(1), float(3.2).div(length(o).add(0.0001)))))
    }).Else(() => {
      o.assign(vec3(0))
      v.assign(vec3(0))
    })
    off.element(i).assign(vec4(o, 0))
    vel.element(i).assign(vec4(v, ring))
  })

  return {
    count: pop.count,
    p0,
    p1,
    p2,
    off,
    vel,
    compute: update().compute(pop.count),
    dispose() {
      for (const n of [p0, p1, p2, off, vel]) (n.value as THREE.BufferAttribute & {dispose?: () => void}).dispose?.()
    },
  }
}
