// basic-visual-decency «demoscene frame rate» (node 15): every piece holds ~60 fps by lowering its render density.
// Before, each piece shrank only under ~42–45 fps, by 15 % at a time, so a mid laptop sat at 30 fps for ~6 s.
// Now: a window over 24 ms acts at once, two windows over 18 ms act too, and the step fits the overshoot (pixel cost
// goes with scale², so scale × √(15 / avg) lands near 15 ms in one step). The first window (hydration, shader compile)
// never counts, so one hiccup does not blur the scene for good. A window is 40 frames or 700 ms, whichever comes first:
// at 12 fps a 40-frame window took 3.3 s, and the poster fallback (guard.ts) won before the density could drop.
// Checked with trajectory/results/15-shots/slowgpu.py (a GPU that needs 24 / 40 / 90 ms for a full laptop frame).

const SLOW_MS = 18
const CLEARLY_SLOW_MS = 24

/** Feed it each window's average frame time; true = lower the density now, by `slowStep(avg)`. */
export function slowGate(): (avgMs: number) => boolean {
  let windows = 0
  let run = 0
  return (avg) => {
    windows += 1
    if (windows === 1 || avg <= SLOW_MS) {
      run = 0
      return false
    }
    run += 1
    if (avg <= CLEARLY_SLOW_MS && run < 2) return false
    run = 0
    return true
  }
}

/** How much to scale the render density by after a slow window: one step toward ~15 ms, 0.5–0.85. */
export function slowStep(avgMs: number): number {
  return Math.min(0.85, Math.max(0.5, Math.sqrt(15 / avgMs)))
}
