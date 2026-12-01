// Camera path shared by the shader uniforms and the pointer ripple (one source of truth).

export type Vec3 = [number, number, number]

export type Camera = {ro: Vec3; fwd: Vec3; right: Vec3; up: Vec3}

const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

/** look: pointer offset in [-1, 1] that nudges the view a little. */
export function cameraAt(t: number, look: [number, number]): Camera {
  const ro: Vec3 = [Math.sin(t * 0.07) * 3.0 + 0.5, 4.4 + Math.sin(t * 0.13) * 0.35, t * 1.1]
  const yaw = Math.sin(t * 0.05) * 0.25 + look[0] * 0.12
  const pitch = -0.25 + look[1] * 0.06
  const fwd = norm([Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)])
  const right = norm(cross([0, 1, 0], fwd))
  const up = cross(fwd, right)
  return {ro, fwd, right, up}
}

/** Where a screen point (uv in shader units) hits the ground plane, or null above the horizon. */
export function groundPoint(cam: Camera, uv: [number, number]): [number, number] | null {
  const rd = norm([
    cam.fwd[0] * 1.6 + cam.right[0] * uv[0] + cam.up[0] * uv[1],
    cam.fwd[1] * 1.6 + cam.right[1] * uv[0] + cam.up[1] * uv[1],
    cam.fwd[2] * 1.6 + cam.right[2] * uv[0] + cam.up[2] * uv[1],
  ])
  if (rd[1] >= -0.02) return null
  const t = (1.2 - cam.ro[1]) / rd[1]
  return [cam.ro[0] + rd[0] * t, cam.ro[2] + rd[2] * t]
}
