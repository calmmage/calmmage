// Sprite materials. Simulated populations compute their orbit + colour in the vertex stage from static attributes
// plus the compute pass's offset; the far field reads fixed buffers. Each sprite keeps at least ~1.4 render pixels
// and dims by the area it was enlarged by, so faint far stars shimmer softly instead of popping in and out.
import * as THREE from "three/webgpu"
import {cameraPosition, dot, exp, float, instanceIndex, max, uv, varying, vec4} from "three/tsl"
import {orbitAt, shadeAt} from "./orbit"
import type {Sim, Uniforms} from "./sim"

type N = any // eslint-disable-line @typescript-eslint/no-explicit-any
type Buf = {toAttribute(): N}

export type Look = "star" | "glow" | "dust"

function finish(center: N, size: N, rgba: N, U: Uniforms, look: Look): THREE.SpriteNodeMaterial {
  const m = new THREE.SpriteNodeMaterial({transparent: true, depthWrite: false, depthTest: false})
  m.blending = look === "dust" ? THREE.NormalBlending : THREE.AdditiveBlending
  m.positionNode = center
  const minPx = look === "star" ? 1.4 : 1.0
  const scale = max(size, cameraPosition.distance(center).mul(U.pxK).mul(minPx))
  m.scaleNode = scale
  const col = varying(vec4(rgba.xyz, rgba.w.mul(size.div(scale).pow(2))))
  const d = uv().sub(0.5).mul(2)
  const r2 = dot(d, d)
  const edge = r2.oneMinus().clamp(0, 1)
  // star: tight gaussian core + faint skirt; glow and dust: wide soft falloff
  const f = look === "star" ? exp(r2.mul(-9)).add(exp(r2.mul(-2.2)).mul(0.06)).mul(edge) : exp(r2.mul(-3.2)).mul(edge)
  if (look === "dust") m.colorNode = vec4(col.xyz, col.w.mul(f).mul(0.85))
  else m.colorNode = vec4(col.xyz.mul(f).mul(col.w), float(1))
  return m
}

export function simMaterial(s: Sim, U: Uniforms, look: Look): THREE.SpriteNodeMaterial {
  const A = s.p0.toAttribute()
  const C = s.p1.toAttribute()
  const G = s.p2.toAttribute()
  const {base, e, E} = orbitAt(A, float(instanceIndex), U)
  const center = base.add(s.off.toAttribute().xyz)
  return finish(center, C.w, shadeAt(C, G, E, e, s.vel.toAttribute(), look === "dust" ? "dust" : "light"), U, look)
}

export function staticMaterial(pos: Buf, col: Buf, U: Uniforms): THREE.SpriteNodeMaterial {
  const P = pos.toAttribute()
  return finish(P.xyz, P.w, col.toAttribute(), U, "star")
}

/** Own quad per sprite set: three's Sprite shares one module-level geometry across renderers, and disposing
 *  another renderer on the same page (dev double-mount, demo switch) must not take this one's buffers along. */
function quad(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
  return g
}

export function sprites(material: THREE.SpriteNodeMaterial, count: number, order: number): THREE.Sprite {
  const s = new THREE.Sprite(material)
  s.geometry = quad()
  s.count = count
  s.frustumCulled = false
  s.renderOrder = order
  return s
}
