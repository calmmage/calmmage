// The work cycle: flock → build (crew summoned in call order) → hold (the structure breathes) → release.
// Each cycle builds the next structure: tower, knot, crystal, helix.
export const SHAPES = 4
const FLOCK = 2
const BUILD = 8
const HOLD = 5.5
const RELEASE = 2.8
const TOTAL = FLOCK + BUILD + HOLD + RELEASE

export type Phase = {shape: number; buildT: number; relT: number; hold: number}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export class Schedule {
  private start = 0
  private shape = 0

  phase(t: number): Phase {
    while (t - this.start >= TOTAL) {
      this.start += TOTAL
      this.shape = (this.shape + 1) % SHAPES
    }
    const c = t - this.start
    const relAt = FLOCK + BUILD + HOLD
    return {
      shape: this.shape,
      buildT: c - FLOCK,
      relT: c - relAt,
      hold: smooth(FLOCK + BUILD - 2, FLOCK + BUILD, c) * (1 - smooth(relAt - 0.5, relAt + 0.5, c)),
    }
  }

  /** Lab click: release the finished structure now, or start the next build if the crew is free. */
  next(t: number) {
    const c = t - this.start
    const relAt = FLOCK + BUILD + HOLD
    if (c < FLOCK) this.start = t - FLOCK
    else if (c < relAt) this.start = t - relAt
    else {
      this.shape = (this.shape + 1) % SHAPES
      this.start = t - FLOCK
    }
  }
}

/** Two roaming attractors the free flock chases: slow Lissajous loops around the build site. */
export function attractors(t: number): [[number, number, number], [number, number, number]] {
  return [
    [Math.cos(t * 0.21) * 3.4, 0.6 + Math.sin(t * 0.33) * 1.3, Math.sin(t * 0.17) * 3.0],
    [Math.cos(t * 0.15 + 2.5) * 3.0, 1.0 + Math.sin(t * 0.27 + 1.0) * 1.2, Math.sin(t * 0.24 + 2.0) * 3.4],
  ]
}
