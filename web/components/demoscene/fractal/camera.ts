// Camera path through the fractal. The same path formula lives in GLSL (scene.ts `pathXY`): the shader
// carves a clear tunnel along it, so the flight never clips the structure.
export type V3 = [number, number, number]
export type Cam = {ro: V3; fwd: V3; right: V3; up: V3; z: number}

export const SPEED = 0.6 // world units per second along z

export function pathXY(z: number): [number, number] {
  return [Math.sin(z * 0.19) * 1.3 + Math.sin(z * 0.071) * 0.9, 1.8 + Math.cos(z * 0.15) * 0.5 + Math.sin(z * 0.053) * 0.35]
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

export const pathPoint = (z: number): V3 => {
  const [x, y] = pathXY(z)
  return [x, y, z]
}

/** Camera at time t; look = gentle steer from the cursor in [-1, 1]². */
export function cameraAt(t: number, look: [number, number]): Cam {
  const z = t * SPEED
  const ro = pathPoint(z)
  const ahead = pathPoint(z + 2.2)
  let fwd = norm(sub(ahead, ro))
  const worldUp: V3 = [0, 1, 0]
  let right = norm(cross(worldUp, fwd))
  let up = cross(fwd, right)
  fwd = norm(add(add(fwd, right, look[0] * 0.32), up, look[1] * 0.2))
  // bank into the curve: roll follows the path's sideways acceleration
  const a = sub(add(pathPoint(z + 1.5), pathPoint(z - 1.5)), add(ro, ro))
  const roll = Math.max(-0.35, Math.min(0.35, -a[0] * 0.9))
  right = norm(cross(worldUp, fwd))
  up = cross(fwd, right)
  const c = Math.cos(roll)
  const s = Math.sin(roll)
  const r2 = add(right.map((v) => v * c) as V3, up, s)
  const u2 = add(up.map((v) => v * c) as V3, right, -s)
  return {ro, fwd, right: r2, up: u2, z}
}

/** A world point straight ahead of the camera along the screen direction (sx, sy) in NDC-aspect units. */
export function pointAlong(cam: Cam, sx: number, sy: number, dist: number, focal: number): V3 {
  const dir = norm(add(add(cam.fwd.map((v) => v * focal) as V3, cam.right, sx), cam.up, sy))
  return add(cam.ro, dir, dist)
}
