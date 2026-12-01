// basic-visual-decency «demoscene frame rate» (node 15): every piece holds ~60 fps by lowering its render density.
// Before, each piece shrank only under ~42–45 fps, so a mid laptop settled into a judder. Now: two windows in a row
// under ~52 fps (avg frame > 19 ms) lower the density; the first window (hydration, shader compile) never counts,
// so one hiccup does not blur the scene for good.

const SLOW_MS = 19

/** Feed it each window's average frame time; true = lower the density now. */
export function slowGate(): (avgMs: number) => boolean {
  let windows = 0
  let run = 0
  return (avg) => {
    windows += 1
    run = windows > 1 && avg > SLOW_MS ? run + 1 : 0
    if (run < 2) return false
    run = 0
    return true
  }
}
