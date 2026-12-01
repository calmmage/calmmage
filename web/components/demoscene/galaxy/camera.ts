// Camera pose as a pure function of time plus the visitor's drag, and framing per layout:
// hero laptop puts the galaxy right of the text, hero phone above it, the lab centres it.
import * as THREE from "three/webgpu"

export type View = {az: number; el: number; zoom: number; lookX: number; lookY: number}

export type Frame = {cx: number; cy: number; dist: number}

export function frameFor(interactive: boolean, phone: boolean): Frame {
  if (interactive) return phone ? {cx: 0.5, cy: 0.5, dist: 40} : {cx: 0.5, cy: 0.5, dist: 27}
  return phone ? {cx: 0.5, cy: 0.3, dist: 38} : {cx: 0.66, cy: 0.5, dist: 30}
}

const AZ0 = 0.6
const EL0 = 0.5 // ~29° above the disc

export function poseCamera(cam: THREE.PerspectiveCamera, t: number, v: View, f: Frame, w: number, h: number) {
  const az = AZ0 + t * 0.014 + v.az + v.lookX * 0.05
  const el = Math.min(1.45, Math.max(0.08, EL0 + Math.sin(t * 0.045) * 0.06 + v.el + v.lookY * 0.035))
  const d = f.dist * v.zoom
  cam.position.set(Math.cos(el) * Math.sin(az) * d, Math.sin(el) * d, Math.cos(el) * Math.cos(az) * d)
  cam.up.set(0, 1, 0)
  cam.lookAt(0, 0, 0)
  cam.rotateZ(-0.32) // tilt the disc into a diagonal: reads as depth, not a flat oval
  cam.aspect = w / h
  cam.setViewOffset(w, h, -(f.cx - 0.5) * w, -(f.cy - 0.5) * h, w, h)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}

const ray = new THREE.Raycaster()
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const ndc = new THREE.Vector2()

/** Where the pointer (canvas-relative 0..1) meets the galaxy plane, or null when it looks past it. */
export function planePoint(cam: THREE.PerspectiveCamera, x: number, y: number, out: THREE.Vector3): THREE.Vector3 | null {
  ndc.set(x * 2 - 1, 1 - y * 2)
  ray.setFromCamera(ndc, cam)
  const hit = ray.ray.intersectPlane(plane, out)
  if (!hit || hit.length() > 16) return null
  return hit
}
