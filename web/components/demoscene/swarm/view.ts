// Camera framing and the pointer ray. Hero on laptop: the build site sits right of the text; on phone it
// sits in the top half; the lab centres it. The key light rides with the camera: always from upper left.
import type {DemoOptions} from "../types"
import type {Look} from "./draw"

type V3 = [number, number, number]
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

export function cameraLook(t: number, opts: DemoOptions, aspect: number, drag: {yaw: number; pitch: number}): Look {
  const yaw = 0.6 + t * 0.045 + drag.yaw
  const pitch = 0.17 + Math.sin(t * 0.09) * 0.05 + drag.pitch
  const fov = 30
  // keep the structure's width on screen on narrow portrait screens
  let dist = 12.5 * Math.max(1, Math.pow(1.25 / aspect, 0.85))
  let shift: [number, number] = [0, 0]
  let calm = 0
  if (!opts.interactive) {
    if (aspect >= 1) {
      shift = [0.42, 0.02]
      dist *= 1.05
      calm = 0.5
    } else {
      shift = [0, 0.4]
      dist *= 0.74
    }
  } else if (aspect < 1) dist *= 0.74
  const target: V3 = [0, -0.15, 0]
  const eye: V3 = [target[0] + Math.cos(pitch) * Math.sin(yaw) * dist, target[1] + Math.sin(pitch) * dist, target[2] + Math.cos(pitch) * Math.cos(yaw) * dist]
  const back: V3 = norm([eye[0] - target[0], 0, eye[2] - target[2]])
  const right: V3 = [back[2], 0, -back[0]]
  const light = norm([-right[0] * 0.75 + back[0] * 0.35, 0.95, -right[2] * 0.75 + back[2] * 0.35])
  return {eye, target, fov, shift, light, calm}
}

/** The pointer as a point in the scene: its ray meets the plane through the build site facing the camera. */
export function pointerRay(look: Look, aspect: number, ndcX: number, ndcY: number): V3 {
  const fwd = norm([look.target[0] - look.eye[0], look.target[1] - look.eye[1], look.target[2] - look.eye[2]])
  const right = norm(cross(fwd, [0, 1, 0]))
  const up = cross(right, fwd)
  const th = Math.tan((look.fov * Math.PI) / 360)
  const x = (ndcX - look.shift[0]) * th * aspect
  const y = (ndcY - look.shift[1]) * th
  const dir = norm([fwd[0] + right[0] * x + up[0] * y, fwd[1] + right[1] * x + up[1] * y, fwd[2] + right[2] * x + up[2] * y])
  const toT = [look.target[0] - look.eye[0], look.target[1] - look.eye[1], look.target[2] - look.eye[2]]
  const d = (toT[0] * fwd[0] + toT[1] * fwd[1] + toT[2] * fwd[2]) / (dir[0] * fwd[0] + dir[1] * fwd[1] + dir[2] * fwd[2])
  return [look.eye[0] + dir[0] * d, look.eye[1] + dir[1] * d, look.eye[2] + dir[2] * d]
}
