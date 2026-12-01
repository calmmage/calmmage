// Camera and composition: where the mantle hangs and where we look from, per screen shape.
export type V3 = [number, number, number]

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const norm = (a: V3): V3 => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1))

export type Camera = {
  eye: V3
  fwd: V3
  right: V3
  up: V3
  tanY: number
  aspect: number
  view: Float32Array
  proj: Float32Array
}

/** Pins along the mantle's top edge: [column fraction, x, y, z]. Gathered tighter than the cloth is wide, so it swags. */
export type Layout = {pins: [number, number, number, number][]; width: number; height: number; wind: V3; eye: V3; target: V3; fovY: number}

export function layoutFor(aspect: number): Layout {
  if (aspect >= 1) {
    // Laptop: the mantle sweeps from far left (fine, dim, behind the text) to near right (big lit folds).
    return {
      pins: [
        [0.03, -14, 3.5, -46],
        [0.2, -9.5, 5.5, -35],
        [0.4, -4.5, 4.6, -24.5],
        [0.6, 0.5, 6.4, -14.5],
        [0.8, 5, 5.4, -5.5],
        [0.92, 9, 7.2, 1.5],
      ],
      width: 64,
      height: 22,
      wind: [-0.55, 0.05, 0.85],
      eye: [0, 1, 17],
      target: [4, 1.5, -12],
      fovY: 46,
    }
  }
  // Phone: a frontal mantle in the upper half, the text reads over the dark lower half.
  return {
    pins: [
      [0, -7.6, 9.0, -6],
      [0.25, -4.2, 10.2, -3],
      [0.5, -0.4, 9.4, -1.5],
      [0.75, 3.4, 10.4, -3],
      [1, 7.0, 9.2, -6.5],
    ],
    width: 24,
    height: 17,
    wind: [0.35, 0.05, 1],
    eye: [0, 2.5, 19],
    target: [0, 2.2, -2],
    fovY: 62,
  }
}

function lookAt(eye: V3, fwd: V3, right: V3, up: V3): Float32Array {
  // Column-major view matrix.
  return new Float32Array([
    right[0], up[0], -fwd[0], 0,
    right[1], up[1], -fwd[1], 0,
    right[2], up[2], -fwd[2], 0,
    -dot(right, eye), -dot(up, eye), dot(fwd, eye), 1,
  ])
}

function perspective(fovY: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovY / 2)
  const nf = 1 / (near - far)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0])
}

/** Slow drift so the folds show depth by parallax; `look` is the eased pointer (-1..1). */
/** `pan` slides the view sideways (world units): the hero keeps the mantle right of its text. */
export function cameraAt(t: number, aspect: number, look: [number, number], pan = 0): Camera {
  const L = layoutFor(aspect)
  const drift: V3 = [Math.sin(t * 0.061) * 1.4 + look[0] * 0.9, Math.sin(t * 0.043 + 1) * 0.5 + look[1] * 0.5, Math.sin(t * 0.037) * 0.8]
  const eye = add(L.eye, add(drift, [pan, 0, 0]))
  const target = add(L.target, [Math.sin(t * 0.05 + 2) * 0.4 + pan * 1.6, Math.sin(t * 0.031) * 0.3, 0])
  const fwd = norm(sub(target, eye))
  const right = norm(cross(fwd, [0, 1, 0]))
  const up = cross(right, fwd)
  const fov = (L.fovY * Math.PI) / 180
  return {eye, fwd, right, up, tanY: Math.tan(fov / 2), aspect, view: lookAt(eye, fwd, right, up), proj: perspective(fov, aspect, 0.5, 120)}
}

/** Ray direction through a screen point given in normalised device coordinates (-1..1). */
export function rayDir(cam: Camera, nx: number, ny: number): V3 {
  return norm(add(cam.fwd, add(mul(cam.right, nx * cam.tanY * cam.aspect), mul(cam.up, ny * cam.tanY))))
}

/** World point → pixel position (origin top-left) and view depth; null behind the camera. */
export function project(cam: Camera, p: V3, w: number, h: number): [number, number, number] | null {
  const d = sub(p, cam.eye)
  const z = dot(d, cam.fwd)
  if (z < 0.1) return null
  const x = dot(d, cam.right) / (z * cam.tanY * cam.aspect)
  const y = dot(d, cam.up) / (z * cam.tanY)
  return [(x * 0.5 + 0.5) * w, (0.5 - y * 0.5) * h, z]
}
