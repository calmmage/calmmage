// What moves the gas: three invisible slow «hands» (deterministic in sim time, so ?t= frames repeat),
// the visitor's cursor, and on the lab page drag swirls and a click supernova.
import type {Push, Splat} from "./sim"

type Hand = {c: [number, number]; a: [number, number]; w: [number, number]; ph: [number, number]; gas: number}

const HANDS: Hand[] = [
  {c: [0.66, 0.52], a: [0.24, 0.3], w: [0.047, 0.031], ph: [0.0, 1.3], gas: 0.0},
  {c: [0.5, 0.48], a: [0.36, 0.3], w: [0.029, 0.043], ph: [2.1, 0.4], gas: 1.0},
  {c: [0.78, 0.4], a: [0.16, 0.26], w: [0.061, 0.023], ph: [4.0, 2.2], gas: 0.6},
]
const TAU = Math.PI * 2

export type Pulse = {x: number; y: number; t0: number}

export class Stir {
  private queue: Splat[] = []
  pulse: Pulse | null = null

  constructor(
    private simW: number,
    private simH: number,
    private aspect: number,
    /** Same calm zone as the shape shader: no new gas is breathed in behind the page text. */
    private calm: [number, number, number, number] = [1, 0, 0, 0],
  ) {}

  private calmAt(x: number, y: number) {
    const [dx, dy, e0, e1] = this.calm
    const v = Math.min(1, Math.max(0, (x * dx + y * dy - e0) / (e1 - e0 || 1)))
    return v * v * (3 - 2 * v)
  }

  /** Idle stirring at sim time t, scaled to a step of dt seconds. */
  hands(t: number, dt: number): Splat[] {
    return HANDS.map((h, i) => {
      const sx = Math.sin(h.w[0] * TAU * t + h.ph[0])
      const sy = Math.sin(h.w[1] * TAU * t + h.ph[1])
      const vx = h.a[0] * h.w[0] * TAU * Math.cos(h.w[0] * TAU * t + h.ph[0])
      const vy = h.a[1] * h.w[1] * TAU * Math.cos(h.w[1] * TAU * t + h.ph[1])
      // each hand breathes gas in now and then, a little heat with it
      const breath = Math.max(0, Math.sin(t * 0.21 + i * 2.1)) ** 6
      const k = 2.5 * dt
      const x = h.c[0] + h.a[0] * sx
      const y = h.c[1] + h.a[1] * sy
      const feed = breath * this.calmAt(x, y)
      return {
        x,
        y,
        r: 0.0065,
        vel: [vx * this.simW * k, vy * this.simH * k],
        dye: [h.gas * feed * 0.6 * dt, 0, feed * 0.35 * dt],
      }
    })
  }

  /** A cursor move from (x0, y0) to (x1, y1), uv with y up. `strong` = lab drag. */
  move(x0: number, y0: number, x1: number, y1: number, strong: boolean) {
    const dx = x1 - x0
    const dy = y1 - y0
    const len = Math.hypot(dx * this.aspect, dy)
    if (len < 1e-5 || len > 0.3) return
    const k = strong ? 12 : 6
    const warm = Math.min(1, len * 25)
    this.queue.push({
      x: x1,
      y: y1,
      r: strong ? 0.0028 : 0.0018,
      vel: [dx * this.simW * k, dy * this.simH * k],
      dye: strong ? [0.07 * warm, 0, 0.012 * warm] : [0, 0, 0.035 * warm],
    })
  }

  /** Lab click: a supernova at (x, y). */
  nova(x: number, y: number, t: number) {
    this.pulse = {x, y, t0: t}
    this.queue.push({x, y, r: 0.0008, vel: [0, 0], dye: [0, 0, 0.6]})
  }

  /** Splats queued by the visitor since the last step. */
  drain(): Splat[] {
    const q = this.queue
    this.queue = []
    return q
  }

  /** The shock and the flash of the current pulse, if any. */
  shock(t: number): {push: Push; flash: [number, number, number]} {
    const p = this.pulse
    const age = p ? t - p.t0 : 99
    if (!p || age > 4) {
      this.pulse = null
      return {push: [0, 0, 0, 0], flash: [0, 0, 0]}
    }
    // the front R(age) eases out; Q = R·dR/dt makes gas at the front ride exactly with it
    const front = 0.03 + 0.34 * (1 - Math.exp(-1.3 * age))
    const speed = 0.34 * 1.3 * Math.exp(-1.3 * age)
    return {
      push: [p.x, p.y, front * speed, front],
      flash: [p.x, p.y, 5 * Math.exp(-age * 1.7)],
    }
  }
}
