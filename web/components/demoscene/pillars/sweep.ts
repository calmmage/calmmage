// The carcass sweep clock: a pure function of time. One front every SWEEP_PERIOD seconds, starting on the
// ground a little ahead of where the camera was when it began; the first one lands ~2 s into a visit.
import {cameraAt} from "./camera"

export const SWEEP_PERIOD = 26
const SWEEP_FIRST = 13.5 // the loop starts at t = 12 (mid-flight), so a front is on screen within seconds
const SPEED = 4.6 // cells per second, same as SW_SPEED in the shader
const LIFE = 120 / SPEED // fully past the visible field

export type Sweep = [number, number, number, number] // origin x, origin z, age (s), on 0..1

export function clockSweep(t: number): Sweep {
  const k = Math.floor((t - SWEEP_FIRST) / SWEEP_PERIOD)
  const ts = SWEEP_FIRST + k * SWEEP_PERIOD
  const cam = cameraAt(ts, [0, 0])
  const x = cam.ro[0] + 2.5 + Math.sin(k * 2.1) * 4
  const z = cam.ro[2] + 15 + Math.cos(k * 1.3) * 3
  return [x, z, t - ts, 1]
}

/** A sweep started at time ts from ground point g (lab click), or off. */
export function pointSweep(t: number, g: [number, number] | null, ts: number): Sweep {
  if (!g || t < ts || t - ts > LIFE) return [0, 0, 0, 0]
  return [g[0], g[1], t - ts, 1]
}
